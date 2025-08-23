# Real-Time Haptic Configuration

This service now supports **real-time haptic configuration** - you can change the haptic feel while the system is running!

## 🎯 Available Configuration Options

### **Detent Count (Clicks per Rotation)**
- **Range**: 1 to 360 detents
- **Default**: 24 detents (15° spacing)
- **Examples**: 
  - 12 detents = 30° spacing (coarse feel)
  - 24 detents = 15° spacing (standard feel)  
  - 48 detents = 7.5° spacing (fine feel)
  - 360 detents = 1° spacing (very fine feel)

### **Haptic Strength**
- **Range**: 0.0 to 2.0
- **Default**: 0.8 (smooth, pleasant)
- **Examples**:
  - 0.3 = very gentle
  - 0.8 = smooth and noticeable
  - 1.5 = strong and crisp
  - 2.0 = very strong

### **Activation Window**
- **Range**: 0.1° to 30.0°
- **Default**: 6.0° (smooth transitions)
- **Examples**:
  - 3.0° = sharp, precise detents
  - 6.0° = smooth, pleasant detents
  - 12.0° = very smooth, wide activation

### **Enable/Disable**
- **Boolean**: true/false
- **Default**: true (haptics enabled)

## 🚀 How to Use

### **Get Motor Service Reference**
```cpp
// In your main code, get a reference to the motor service
SimpleFOCMotorService* motor_service = get_motor_service(); // however you access it
```

### **Change Detent Count (Most Common)**
```cpp
// Change to 12 detents (30° spacing) - coarse feel
motor_service->setDetentCount(12);

// Change to 48 detents (7.5° spacing) - fine feel  
motor_service->setDetentCount(48);

// Change to 360 detents (1° spacing) - very fine feel
motor_service->setDetentCount(360);
```

### **Adjust Haptic Strength**
```cpp
// Make haptics gentler
motor_service->setHapticStrength(0.5f);

// Make haptics stronger
motor_service->setHapticStrength(1.2f);

// Disable haptics completely
motor_service->setHapticStrength(0.0f);
```

### **Fine-tune Activation Window**
```cpp
// Sharp, precise detents
motor_service->setHapticWindow(3.0f);

// Very smooth, wide activation
motor_service->setHapticWindow(12.0f);
```

### **Enable/Disable Haptics**
```cpp
// Turn off haptics temporarily
motor_service->enableHaptics(false);

// Turn haptics back on
motor_service->enableHaptics(true);
```

### **Set Complete Configuration**
```cpp
SimpleFOCMotorService::HapticConfig config;
config.detent_count = 36;      // 36 detents (10° spacing)
config.strength = 1.0f;        // Medium strength
config.window_size = 8.0f;     // Smooth activation
config.enabled = true;         // Enable haptics

motor_service->setHapticConfig(config);
```

### **Get Current Configuration**
```cpp
SimpleFOCMotorService::HapticConfig current = motor_service->getHapticConfig();
ESP_LOGI(TAG, "Current: %d detents, strength=%.2f, window=%.1f°, enabled=%s",
         current.detent_count, current.strength, current.window_size, 
         current.enabled ? "true" : "false");
```

## 🎛️ Real-World Examples

### **Volume Knob (Coarse)**
```cpp
motor_service->setDetentCount(12);      // 12 detents = 30° spacing
motor_service->setHapticStrength(0.6f); // Gentle strength
motor_service->setHapticWindow(8.0f);   // Smooth activation
```

### **Fine Control Knob**
```cpp
motor_service->setDetentCount(72);      // 72 detents = 5° spacing  
motor_service->setHapticStrength(0.4f); // Very gentle
motor_service->setHapticWindow(4.0f);   // Sharp activation
```

### **Gaming Knob (Strong)**
```cpp
motor_service->setDetentCount(24);      // 24 detents = 15° spacing
motor_service->setHapticStrength(1.5f); // Strong feedback
motor_service->setHapticWindow(5.0f);   // Crisp activation
```

## ⚡ Performance Notes

- **Real-time**: All changes take effect immediately
- **Thread-safe**: Can be called from any task
- **Validation**: Invalid values are rejected with warnings
- **Logging**: All changes are logged for debugging

## 🔧 Integration Ideas

1. **Button Presses**: Change detent count with button combinations
2. **Serial Commands**: Control via USB/serial interface
3. **Web Interface**: Remote haptic configuration
4. **Presets**: Save/load different haptic profiles
5. **Context-Aware**: Different haptics for different modes

## 🎉 Next Steps

Once you're happy with the real-time haptic configuration, we can add:
- **Snap Haptics**: Sharp, momentary feedback
- **Stop Haptics**: Hard stops at boundaries
- **Custom Patterns**: Complex haptic sequences
- **Haptic Profiles**: Save/restore configurations
