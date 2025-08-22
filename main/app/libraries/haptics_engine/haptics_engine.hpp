#pragma once
#include <vector>
#include <cstdint>

namespace haptics {

// --- Config structs ---------------------------------------------------------
struct Click {
    float period_rad;   // distance between detents, radians (e.g., 10° = 0.174533)
    float strength;     // relative intensity (maps to Kp; 0..1 typical)
    float width_rad;    // size of the well around each detent center (<= period)
};

struct Snap {
    float angle_rad;    // absolute target angle in radians (virtual space)
    float strength;     // relative intensity (maps to spring constant)
    float capture_rad;  // radius where snap engages (0..pi)
};

struct Stop {
    float min_angle_rad; // inclusive lower bound (virtual, can be <0 or >2π)
    float max_angle_rad; // inclusive upper bound
    float k;             // stiffness when outside bounds
    float d;             // damping when outside bounds
};

struct HapticConfig {
    float start_offset_rad = 0.0f; // virtual origin offset applied to measured angle
    std::vector<Click> clicks;     // optional (0..n)
    std::vector<Snap> snaps;       // optional (0..n)
    std::vector<Stop> stops;       // optional (0..n)
    float friction = 0.0f;         // Coulomb friction term (Nm normalized)
    float torque_limit = 1.0f;     // clamp on total torque command (normalized)
};

// --- Engine -----------------------------------------------------------------
class Engine {
  public:
    Engine();

    void set_config(const HapticConfig& cfg);
    const HapticConfig& config() const { return cfg_; }

    // Compute torque at virtual angle `phi` (radians) and angular velocity `omega` (rad/s).
    // Returns normalized torque in range [-torque_limit, +torque_limit].
    float compute(float phi, float omega);

  private:
    HapticConfig cfg_{};

    // helpers
    static inline float clamp(float x, float lo, float hi) {
        return (x < lo) ? lo : (x > hi) ? hi : x;
    }
    static inline float wrap_pi(float x);
    static inline float signum(float x) { return (x > 0.f) - (x < 0.f); }

    float click_kp(const Click& c) const;  // map strength/width → Kp
    float click_kd(const Click& c) const;  // width-scaled damping
};

} // namespace haptics