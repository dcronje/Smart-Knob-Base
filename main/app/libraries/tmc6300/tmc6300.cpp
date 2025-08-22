#include "tmc6300.h"
#include "esp_rom_sys.h"

static const char* TAG = "TMC6300";

esp_err_t TMC6300::initialize() {
    ESP_ERROR_CHECK(initGPIO());
    ESP_ERROR_CHECK(initMCPWM());
    initialized_ = true;
    return ESP_OK;
}

esp_err_t TMC6300::initGPIO() {
    // Low sides as plain GPIO outputs, start LOW (off)
    gpio_config_t io{};
    io.mode = GPIO_MODE_OUTPUT;
    io.pull_up_en = GPIO_PULLUP_DISABLE;
    io.pull_down_en = GPIO_PULLDOWN_DISABLE;

    io.pin_bit_mask = (1ULL<<pins_.a_low) | (1ULL<<pins_.b_low) | (1ULL<<pins_.c_low);
    ESP_ERROR_CHECK(gpio_config(&io));
    LS(0,0,0);

    // EN as output (if present) and start low
    if (pins_.has_en) {
        gpio_config_t en{};
        en.mode = GPIO_MODE_OUTPUT;
        en.pull_up_en = GPIO_PULLUP_DISABLE;
        en.pull_down_en = GPIO_PULLDOWN_DISABLE;
        en.pin_bit_mask = (1ULL<<pins_.en);
        ESP_ERROR_CHECK(gpio_config(&en));
        gpio_set_level(pins_.en, 0);
    }

    // High sides are MCPWM pins set in initMCPWM()

    // FAULT input (SparkFun board is typically active-low with external pull-up)
    gpio_config_t f{};
    f.mode = GPIO_MODE_INPUT;
    f.pull_down_en = GPIO_PULLDOWN_DISABLE;
    f.pull_up_en   = GPIO_PULLUP_DISABLE;
    f.pin_bit_mask = (1ULL<<pins_.fault);
    ESP_ERROR_CHECK(gpio_config(&f));
    return ESP_OK;
}

esp_err_t TMC6300::initMCPWM() {
    // One timer @ pwm_hz, shared by three operators (A,B,C)
    mcpwm_timer_config_t tcfg{};
    tcfg.group_id      = 0;
    tcfg.clk_src       = MCPWM_TIMER_CLK_SRC_DEFAULT;
    tcfg.resolution_hz = resolution_hz_;
    tcfg.period_ticks  = resolution_hz_ / static_cast<uint32_t>(pwm_hz_);
    tcfg.count_mode    = MCPWM_TIMER_COUNT_MODE_UP;
    ESP_ERROR_CHECK(mcpwm_new_timer(&tcfg, &timer_));
    period_ticks_ = tcfg.period_ticks;

    auto mk_op = [&](int idx, gpio_num_t gh) {
        mcpwm_oper_handle_t op;
        mcpwm_operator_config_t ocfg{};
        ocfg.group_id = 0;
        ESP_ERROR_CHECK(mcpwm_new_operator(&ocfg, &op));
        ESP_ERROR_CHECK(mcpwm_operator_connect_timer(op, timer_));

        // Generator for high-side pin
        mcpwm_gen_handle_t genH;
        mcpwm_generator_config_t gcfg{};
        gcfg.gen_gpio_num = gh;
        ESP_ERROR_CHECK(mcpwm_new_generator(op, &gcfg, &genH));

        // Compare
        mcpwm_cmpr_handle_t cmp;
        mcpwm_comparator_config_t ccfg{};
        ccfg.flags.update_cmp_on_tez = true;
        ESP_ERROR_CHECK(mcpwm_new_comparator(op, &ccfg, &cmp));

        // Timer event action (LOW at EMPTY)
        mcpwm_gen_timer_event_action_t tev;
        tev.direction = MCPWM_TIMER_DIRECTION_UP;
        tev.event     = MCPWM_TIMER_EVENT_EMPTY;
        tev.action    = MCPWM_GEN_ACTION_LOW;

        ESP_ERROR_CHECK(mcpwm_generator_set_actions_on_timer_event(
            genH,
            tev,                             // pass by value
            MCPWM_GEN_TIMER_EVENT_ACTION_END()
        ));

        // Compare event action (HIGH after compare)
        mcpwm_gen_compare_event_action_t cev;
        cev.direction  = MCPWM_TIMER_DIRECTION_UP;
        cev.comparator = cmp;
        cev.action     = MCPWM_GEN_ACTION_HIGH;

        ESP_ERROR_CHECK(mcpwm_generator_set_actions_on_compare_event(
            genH,
            cev,                             // pass by value
            MCPWM_GEN_COMPARE_EVENT_ACTION_END()
        ));

        op_[idx] = op;
        genH_[idx] = genH;
        cmp_[idx] = cmp;
    };

    mk_op(0, pins_.a_high);
    mk_op(1, pins_.b_high);
    mk_op(2, pins_.c_high);

    ESP_ERROR_CHECK(mcpwm_timer_enable(timer_));
    ESP_ERROR_CHECK(mcpwm_timer_start_stop(timer_, MCPWM_TIMER_START_NO_STOP));
    ESP_LOGI(TAG, "MCPWM ready @ %d Hz", pwm_hz_);
    return ESP_OK;
}

bool TMC6300::faultActive() const {
    // On SparkFun TMC6300, FAULT pin goes HIGH on fault (through pull-up).
    return gpio_get_level(pins_.fault) == 1;
}

esp_err_t TMC6300::enable() {
    if (!initialized_) return ESP_ERR_INVALID_STATE;

    if (pins_.has_en) {
        gpio_set_level(pins_.en, 1);
        vTaskDelay(pdMS_TO_TICKS(2));
    }

    // Bootstrap/wake: step through a brief sequence that toggles high-sides with BBM on low-sides
    auto HS = [&](int a,int b,int c){
        uint32_t duty = 0; // 0% at start
        mcpwm_comparator_set_compare_value(cmp_[0], duty);
        mcpwm_comparator_set_compare_value(cmp_[1], duty);
        mcpwm_comparator_set_compare_value(cmp_[2], duty);
        // enable PWM on selected high side by setting compare slightly > 0
        if (a) mcpwm_comparator_set_compare_value(cmp_[0], period_ticks_/20);
        if (b) mcpwm_comparator_set_compare_value(cmp_[1], period_ticks_/20);
        if (c) mcpwm_comparator_set_compare_value(cmp_[2], period_ticks_/20);
    };
    auto LS = [&](int a,int b,int c){
        gpio_set_level(pins_.a_low, a);
        gpio_set_level(pins_.b_low, b);
        gpio_set_level(pins_.c_low, c);
    };

    const int ms_per_step = 2;
    struct { uint8_t ha,hb,hc, la,lb,lc; } seq[] = {
        {1,0,0, 0,1,0}, // A+  B-
        {0,1,0, 0,0,1}, // B+  C-
        {0,0,1, 1,0,0}, // C+  A-
        {1,0,0, 0,0,1}, // A+  C-
        {0,1,0, 1,0,0}, // B+  A-
        {0,0,1, 0,1,0}, // C+  B-
    };
    for (auto&s:seq){
        LS(0,0,0); esp_rom_delay_us(1);
        LS(s.la,s.lb,s.lc);
        HS(s.ha,s.hb,s.hc);
        vTaskDelay(pdMS_TO_TICKS(ms_per_step));
    }
    setPhaseVoltage(0,0,0);
    LS(0,0,0);

    enabled_ = true;
    return ESP_OK;
}

void TMC6300::disable() {
    setPhaseVoltage(0,0,0);
    gpio_set_level(pins_.a_low, 0);
    gpio_set_level(pins_.b_low, 0);
    gpio_set_level(pins_.c_low, 0);
    if (pins_.has_en) gpio_set_level(pins_.en, 0);
    enabled_ = false;
}

void TMC6300::HS(int a, int b, int c) {
    // helper to quickly zero or set compare to 100%
    uint32_t a_cmp = a ? period_ticks_ - 1 : 0;
    uint32_t b_cmp = b ? period_ticks_ - 1 : 0;
    uint32_t c_cmp = c ? period_ticks_ - 1 : 0;
    mcpwm_comparator_set_compare_value(cmp_[0], a_cmp);
    mcpwm_comparator_set_compare_value(cmp_[1], b_cmp);
    mcpwm_comparator_set_compare_value(cmp_[2], c_cmp);
}
void TMC6300::LS(int a, int b, int c) {
    gpio_set_level(pins_.a_low, a);
    gpio_set_level(pins_.b_low, b);
    gpio_set_level(pins_.c_low, c);
}

void TMC6300::setPhaseVoltage(float dutyA, float dutyB, float dutyC) {
    if (!initialized_) return;
    auto sat = [&](float x)->uint32_t {
        if (x < 0.f) x = 0.f;
        if (x > 1.f) x = 1.f;
        return (uint32_t)lrintf(x * (float)period_ticks_);
    };
    mcpwm_comparator_set_compare_value(cmp_[0], sat(dutyA));
    mcpwm_comparator_set_compare_value(cmp_[1], sat(dutyB));
    mcpwm_comparator_set_compare_value(cmp_[2], sat(dutyC));

    // Low sides off by default (unless sourcing/sinking choice below turns one on)
}

// app/libraries/tmc6300/tmc6300.cpp
// app/libraries/tmc6300/tmc6300.cpp
void TMC6300::setTorqueAtAngle(float torque_norm, float mech_deg) {
    if (!initialized_) return;

    float mag = fabsf(torque_norm);
    if (mag < 1e-3f) {
        // idle: no current path
        setPhaseVoltage(0,0,0);
        gpio_set_level(pins_.a_low, 0);
        gpio_set_level(pins_.b_low, 0);
        gpio_set_level(pins_.c_low, 0);
        return;
    }

    // Rotor electrical base angle from mechanical angle
    float elec_base_deg = (invert_elec_ ? -1.0f : 1.0f) * (float)MOTOR_POLE_PAIRS * mech_deg + elec_offset_deg_;

    // For positive torque, advance +90° electrical; negative torque, -90°
    float elec_cmd_deg = elec_base_deg + (torque_norm >= 0.f ? +90.0f : -90.0f);
    float e = elec_cmd_deg * (float)M_PI / 180.0f;

    // 3-phase sine voltages
    const float d = 2.0f * (float)M_PI / 3.0f;
    float sa = sinf(e);
    float sb = sinf(e - d);
    float sc = sinf(e + d);

    // Scale to [0..1] duties with requested magnitude
    float ua = 0.5f * (sa + 1.0f) * mag;
    float ub = 0.5f * (sb + 1.0f) * mag;
    float uc = 0.5f * (sc + 1.0f) * mag;

    // Source = most positive phase, Sink = most negative (low-side)
    int src = idx_max3(sa, sb, sc);
    int snk = idx_min3(sa, sb, sc);

    float dutyA = (src == 0) ? ua : 0.0f;
    float dutyB = (src == 1) ? ub : 0.0f;
    float dutyC = (src == 2) ? uc : 0.0f;

    // BBM on low-sides
    gpio_set_level(pins_.a_low, 0);
    gpio_set_level(pins_.b_low, 0);
    gpio_set_level(pins_.c_low, 0);
    if (snk == 0) gpio_set_level(pins_.a_low, 1);
    if (snk == 1) gpio_set_level(pins_.b_low, 1);
    if (snk == 2) gpio_set_level(pins_.c_low, 1);

    setPhaseVoltage(dutyA, dutyB, dutyC);
}


void TMC6300::setElectricalVectorDeg(float elec_deg, float mag) {
    if (!initialized_) return;
    if (mag < 1e-4f) {
        setPhaseVoltage(0,0,0);
        gpio_set_level(pins_.a_low, 0);
        gpio_set_level(pins_.b_low, 0);
        gpio_set_level(pins_.c_low, 0);
        return;
    }
    float elec = (invert_elec_ ? -elec_deg : elec_deg) + elec_offset_deg_;
    float e = elec * (float)M_PI/180.0f;
    const float d = 2.0f*(float)M_PI/3.0f;
    float sa = sinf(e);
    float sb = sinf(e - d);
    float sc = sinf(e + d);
    float ua = 0.5f * (sa + 1.0f) * mag;
    float ub = 0.5f * (sb + 1.0f) * mag;
    float uc = 0.5f * (sc + 1.0f) * mag;

    int src = idx_max3(sa, sb, sc);
    int snk = idx_min3(sa, sb, sc);

    float dutyA = (src == 0) ? ua : 0.0f;
    float dutyB = (src == 1) ? ub : 0.0f;
    float dutyC = (src == 2) ? uc : 0.0f;

    // BBM for lows
    gpio_set_level(pins_.a_low, 0);
    gpio_set_level(pins_.b_low, 0);
    gpio_set_level(pins_.c_low, 0);

    if (snk == 0) gpio_set_level(pins_.a_low, 1);
    if (snk == 1) gpio_set_level(pins_.b_low, 1);
    if (snk == 2) gpio_set_level(pins_.c_low, 1);

    setPhaseVoltage(dutyA, dutyB, dutyC);
}


