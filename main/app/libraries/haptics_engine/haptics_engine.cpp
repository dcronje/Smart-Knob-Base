#include "haptics_engine.hpp"
#include <cmath>

namespace haptics {

static constexpr float PI = 3.14159265358979323846f;

inline float Engine::wrap_pi(float x) {
    // Wrap to (-pi, pi]
    while (x <= -PI) x += 2.f*PI;
    while (x >   PI) x -= 2.f*PI;
    return x;
}

Engine::Engine() { }

void Engine::set_config(const HapticConfig& cfg) { cfg_ = cfg; }

float Engine::click_kp(const Click& c) const {
    // Heuristic: Kp scales with strength and inversely with width
    // Wider wells → lower stiffness so the integrated energy feels consistent
    const float min_width = 0.01f; // rad
    float w = c.width_rad > min_width ? c.width_rad : min_width;
    return 6.0f * c.strength / w;  // tune constant (6.0) empirically
}

float Engine::click_kd(const Click& c) const {
    // Scale D with (width/period) to keep narrow detents from buzzing, as discussed
    float ratio = (c.period_rad > 1e-6f) ? (c.width_rad / c.period_rad) : 0.5f;
    if (ratio < 0.1f) ratio = 0.1f;
    if (ratio > 1.0f) ratio = 1.0f;
    return 0.02f * c.strength * ratio; // tune constant
}

float Engine::compute(float phi, float omega) {
    float T = 0.f;

    // CLICK detents
    for (const auto& c : cfg_.clicks) {
        if (c.period_rad <= 1e-6f) continue;
    
        // nearest detent center
        float center = std::round(phi / c.period_rad) * c.period_rad;
        float e_full = wrap_pi(center - phi);
    
        // Clamp error so spring doesn't grow without bound
        float e = e_full;
        const float e_max = 0.5f * c.period_rad;               // half the sector
        if (e >  e_max) e =  e_max;
        if (e < -e_max) e = -e_max;
    
        // Stiffness scaled by strength and period so 24-click and 12-click feel comparable
        float k  = 0.05f * c.strength * (2.0f * PI / c.period_rad); // tune 0.03–0.08
        float kd = click_kd(c);
    
        T += k * e - kd * omega;
    }

    // SNAP points (nearest only)
    if (!cfg_.snaps.empty()) {
        const Snap* best = nullptr; float best_err = 1e9f; float e_best = 0.f;
        for (const auto& s : cfg_.snaps) {
            float e = wrap_pi(s.angle_rad - phi);
            float ae = std::fabs(e);
            if (ae < best_err) { best_err = ae; best = &s; e_best = e; }
        }
        if (best && best_err < best->capture_rad) {
            float ks = 4.0f * best->strength / (best->capture_rad + 1e-6f); // heuristic
            float ds = 0.03f * best->strength;
            T += ks * e_best - ds * omega;
        }
    }

    // STOP walls
    for (const auto& w : cfg_.stops) {
        float phi_clamped = (phi < w.min_angle_rad) ? w.min_angle_rad : (phi > w.max_angle_rad) ? w.max_angle_rad : phi;
        float e = phi_clamped - phi; // zero inside range
        if (e != 0.f) {
            // Nonlinear stiffening near wall
            float stiff = w.k * (1.f + 0.5f * e * e);
            T += stiff * e - w.d * omega;
        }
    }

    // Coulomb friction
    if (std::fabs(omega) > 1e-4f) {
        T -= cfg_.friction * signum(omega);
    }

    // clamp
    if (T > cfg_.torque_limit) T = cfg_.torque_limit;
    if (T < -cfg_.torque_limit) T = -cfg_.torque_limit;
    return T;
}

} // namespace haptics