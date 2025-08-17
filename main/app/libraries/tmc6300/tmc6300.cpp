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
    // Low-sides as plain GPIO outputs, start LOW (off)
    gpio_config_t io{};
    io.mode = GPIO_MODE_OUTPUT;
    io.pin_bit_mask = (1ULL << pins_.a_low) |
                      (1ULL << pins_.b_low) |
                      (1ULL << pins_.c_low);
    ESP_ERROR_CHECK(gpio_config(&io));
    gpio_set_level(pins_.a_low, 0);
    gpio_set_level(pins_.b_low, 0);
    gpio_set_level(pins_.c_low, 0);

    // High-sides are MCPWM outputs (configured in initMCPWM)

    // EN (optional)
    if (pins_.has_en && pins_.en >= 0) {
        gpio_config_t enio{};
        enio.mode = GPIO_MODE_OUTPUT;
        enio.pin_bit_mask = (1ULL << pins_.en);
        ESP_ERROR_CHECK(gpio_config(&enio));
        gpio_set_level(pins_.en, 0); // start disabled
    }

    // FAULT input (open-drain active-low on many boards; external pull-up recommended)
    gpio_config_t f{};
    f.mode = GPIO_MODE_INPUT;
    f.pull_down_en = GPIO_PULLDOWN_DISABLE;
    f.pull_up_en   = GPIO_PULLUP_DISABLE; // you said you added ~6k external pull-up—good.
    f.pin_bit_mask = (1ULL << pins_.fault);
    ESP_ERROR_CHECK(gpio_config(&f));

    return ESP_OK;
}

esp_err_t TMC6300::initMCPWM() {
    // One timer @ pwm_hz_, shared by 3 operators (A,B,C)
    mcpwm_timer_config_t tcfg = {};
    tcfg.group_id      = 0;
    tcfg.clk_src       = MCPWM_TIMER_CLK_SRC_DEFAULT;
    tcfg.resolution_hz = resolution_hz_;
    tcfg.period_ticks  = resolution_hz_ / static_cast<uint32_t>(pwm_hz_);
    tcfg.count_mode    = MCPWM_TIMER_COUNT_MODE_UP;
    ESP_ERROR_CHECK(mcpwm_new_timer(&tcfg, &timer_));
    period_ticks_ = tcfg.period_ticks;

    auto mk_op = [&](int idx, gpio_num_t gh) {
        // Operator
        mcpwm_oper_handle_t op;
        mcpwm_operator_config_t ocfg = {};
        ocfg.group_id = 0;
        ESP_ERROR_CHECK(mcpwm_new_operator(&ocfg, &op));
        ESP_ERROR_CHECK(mcpwm_operator_connect_timer(op, timer_));

        // Generator for HIGH-side PWM
        mcpwm_generator_config_t gcfg = {};
        gcfg.gen_gpio_num = gh;
        mcpwm_gen_handle_t genH;
        ESP_ERROR_CHECK(mcpwm_new_generator(op, &gcfg, &genH));

        // Comparator
        mcpwm_comparator_config_t ccfg = {};
        ccfg.flags.update_cmp_on_tez = 1;
        mcpwm_cmpr_handle_t cmp;
        ESP_ERROR_CHECK(mcpwm_new_comparator(op, &ccfg, &cmp));
        ESP_ERROR_CHECK(mcpwm_comparator_set_compare_value(cmp, 0));

        // Actions: set HIGH at timer start (TEZ), go LOW at compare
        ESP_ERROR_CHECK(mcpwm_generator_set_actions_on_timer_event(
            genH,
            MCPWM_GEN_TIMER_EVENT_ACTION(
                MCPWM_TIMER_DIRECTION_UP,
                MCPWM_TIMER_EVENT_EMPTY, // TEZ
                MCPWM_GEN_ACTION_HIGH
            ),
            MCPWM_GEN_TIMER_EVENT_ACTION_END()
        ));
        ESP_ERROR_CHECK(mcpwm_generator_set_actions_on_compare_event(
            genH,
            MCPWM_GEN_COMPARE_EVENT_ACTION(
                MCPWM_TIMER_DIRECTION_UP,
                cmp,
                MCPWM_GEN_ACTION_LOW
            ),
            MCPWM_GEN_COMPARE_EVENT_ACTION_END()
        ));

        op_[idx]   = op;
        genH_[idx] = genH;
        cmp_[idx]  = cmp;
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
    return gpio_get_level(pins_.fault) == 1; // high == FAULT on SparkFun
}

esp_err_t TMC6300::enable() {
    if (!initialized_) return ESP_ERR_INVALID_STATE;
    if (pins_.has_en) { gpio_set_level(pins_.en, 1); vTaskDelay(pdMS_TO_TICKS(2)); }

    if (faultActive()) {
        ESP_LOGW(TAG, "Enabling with FAULT **HIGH**; doing wake bootstrap kick…");
        for (int i = 0; i < 8 && faultActive(); ++i) {
            wakeBootstrapKick_(10);
            vTaskDelay(pdMS_TO_TICKS(20));
        }
        if (faultActive()) ESP_LOGW(TAG, "FAULT still HIGH after kick (will try again later)");
    }
    enabled_ = true;
    return ESP_OK;
}

void TMC6300::disable() {
    // drive all to 0
    if (cmp_[0]) mcpwm_comparator_set_compare_value(cmp_[0], 0);
    if (cmp_[1]) mcpwm_comparator_set_compare_value(cmp_[1], 0);
    if (cmp_[2]) mcpwm_comparator_set_compare_value(cmp_[2], 0);
    gpio_set_level(pins_.a_low, 0);
    gpio_set_level(pins_.b_low, 0);
    gpio_set_level(pins_.c_low, 0);

    if (pins_.has_en) {
        gpio_set_level(pins_.en, 0);
    }
    enabled_ = false;
}

void TMC6300::wakeBootstrapKick_(uint16_t ms_each_phase) {
    const uint32_t hsTicks = dutyToTicks(0.12f); // ~12% duty
    auto kickOne = [&](gpio_num_t gl, mcpwm_cmpr_handle_t cmp) {
        // 1) Pull switch-node hard LOW to charge bootstrap
        gpio_set_level(gl, 1);         // low-side ON
        esp_rom_delay_us(80);              // 50–100 us is plenty for charging
        gpio_set_level(gl, 0);         // low-side OFF

        // 2) Pulse high-side a bit (now it has gate drive)
        mcpwm_comparator_set_compare_value(cmp, hsTicks);
        vTaskDelay(pdMS_TO_TICKS(ms_each_phase));
        mcpwm_comparator_set_compare_value(cmp, 0);
    };

    kickOne(pins_.a_low, cmp_[0]);
    kickOne(pins_.b_low, cmp_[1]);
    kickOne(pins_.c_low, cmp_[2]);
}

// Choose which low-side to turn on (sink) by the most negative sine
static inline int idx_min3(float a, float b, float c) {
    return (a <= b && a <= c) ? 0 : (b <= c ? 1 : 2);
}
static inline int idx_max3(float a, float b, float c) {
    return (a >= b && a >= c) ? 0 : (b >= c ? 1 : 2);
}

void TMC6300::setPhaseVoltage(float ua, float ub, float uc) {
    // clamp
    ua = fminf(fmaxf(ua, 0.0f), 1.0f);
    ub = fminf(fmaxf(ub, 0.0f), 1.0f);
    uc = fminf(fmaxf(uc, 0.0f), 1.0f);

    // PWM only on high-sides
    mcpwm_comparator_set_compare_value(cmp_[0], dutyToTicks(ua));
    mcpwm_comparator_set_compare_value(cmp_[1], dutyToTicks(ub));
    mcpwm_comparator_set_compare_value(cmp_[2], dutyToTicks(uc));
}

esp_err_t TMC6300::setTorqueAtAngle(float torque, float mech_deg) {
    if (!ready())                 return ESP_ERR_INVALID_STATE;
    if (faultActive())            return ESP_ERR_INVALID_STATE;

    // electrical angle
    float elec = mech_deg * (float)MOTOR_POLE_PAIRS * (float)M_PI / 180.0f;
    const float d = 2.0f * (float)M_PI / 3.0f;

    // raw sines in [-1..1]
    float sa = sinf(elec);
    float sb = sinf(elec - d);
    float sc = sinf(elec + d);

    // map positive half-waves to 0..1, scale by |torque|
    float t = fminf(fmaxf(torque, -1.0f), 1.0f);
    float ua = 0.5f * (sa + 1.0f) * fabsf(t);
    float ub = 0.5f * (sb + 1.0f) * fabsf(t);
    float uc = 0.5f * (sc + 1.0f) * fabsf(t);

    // Select the **source** (max positive) for HS PWM
    int src = idx_max3(sa, sb, sc);
    // Select the **sink** (most negative) for LS ON
    int snk = idx_min3(sa, sb, sc);

    // Only keep PWM on the chosen source; others float
    float dutyA = (src == 0) ? ua : 0.0f;
    float dutyB = (src == 1) ? ub : 0.0f;
    float dutyC = (src == 2) ? uc : 0.0f;

    // BREAK-BEFORE-MAKE on low-sides to avoid shoot-through
    gpio_set_level(pins_.a_low, 0);
    gpio_set_level(pins_.b_low, 0);
    gpio_set_level(pins_.c_low, 0);
    esp_rom_delay_us(2);

    // Turn ON the selected sink low-side (logic 1 = low FET ON)
    switch (snk) {
        case 0: gpio_set_level(pins_.a_low, 1); break;
        case 1: gpio_set_level(pins_.b_low, 1); break;
        case 2: gpio_set_level(pins_.c_low, 1); break;
    }

    setPhaseVoltage(dutyA, dutyB, dutyC);
    return ESP_OK;
}



void TMC6300::buzzTest(uint16_t ms) {
    if (!ready()) return;
    // Tiny fixed duty to feel a buzz
    setPhaseVoltage(0.10f, 0.10f, 0.10f);
    vTaskDelay(pdMS_TO_TICKS(ms));
    setPhaseVoltage(0,0,0);
}

void TMC6300::phaseBuzzSelfTest() {
    // A: sink on low-side, then HS PWM
    gpio_set_level(pins_.a_low, 1); esp_rom_delay_us(100); gpio_set_level(pins_.a_low, 0);
    setPhaseVoltage(0.20f, 0.0f, 0.0f); vTaskDelay(pdMS_TO_TICKS(200));
    setPhaseVoltage(0,0,0); vTaskDelay(pdMS_TO_TICKS(80));

    // B
    gpio_set_level(pins_.b_low, 1); esp_rom_delay_us(100); gpio_set_level(pins_.b_low, 0);
    setPhaseVoltage(0.0f, 0.20f, 0.0f); vTaskDelay(pdMS_TO_TICKS(200));
    setPhaseVoltage(0,0,0); vTaskDelay(pdMS_TO_TICKS(80));

    // C
    gpio_set_level(pins_.c_low, 1); esp_rom_delay_us(100); gpio_set_level(pins_.c_low, 0);
    setPhaseVoltage(0.0f, 0.0f, 0.20f); vTaskDelay(pdMS_TO_TICKS(200));
    setPhaseVoltage(0,0,0); vTaskDelay(pdMS_TO_TICKS(80));
}

void TMC6300::sixStepKick(uint16_t ms_per_step) {
    if (!ready() || faultActive()) return;
    const float duty = 0.25f; // gentle
    auto HS = [&](int a,int b,int c){ setPhaseVoltage(a?duty:0, b?duty:0, c?duty:0); };

    // sequence: A+ B-, B+ C-, C+ A-, then reverse return
    auto LS = [&](int al,int bl,int cl){
        gpio_set_level(pins_.a_low, al);
        gpio_set_level(pins_.b_low, bl);
        gpio_set_level(pins_.c_low, cl);
    };

    struct Step { int ha,hb,hc, la,lb,lc; } seq[] = {
        {1,0,0, 0,1,0}, // A+  B-
        {0,1,0, 0,0,1}, // B+  C-
        {0,0,1, 1,0,0}, // C+  A-
        {0,1,0, 1,0,0}, // B+  A-
        {1,0,0, 0,0,1}, // A+  C-
        {0,0,1, 0,1,0}, // C+  B-
    };

    for (auto& s : seq) {
        LS(0,0,0); esp_rom_delay_us(2); // BBM
        LS(s.la, s.lb, s.lc);
        HS(s.ha, s.hb, s.hc);
        vTaskDelay(pdMS_TO_TICKS(ms_per_step));
    }
    // off
    setPhaseVoltage(0,0,0);
    LS(0,0,0);
}
