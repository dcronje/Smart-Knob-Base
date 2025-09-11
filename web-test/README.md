# SmartKnob Web Test Application

A Node.js test application for communicating with the SmartKnob ESP32-S3 device via UART using Protocol Buffers.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd web-test
npm install
```

### 2. Hardware Setup

Connect your FTDI programmer to the ESP32-S3:

| FTDI Pin | ESP32-S3 Pin | Description |
|----------|--------------|-------------|
| TX       | GPIO 16      | ESP32-S3 RX |
| RX       | GPIO 17      | ESP32-S3 TX |
| GND      | GND          | Ground      |
| 3.3V     | 3.3V         | Power (optional) |

**Important**: Make sure the ESP32-S3 is powered separately (via USB or external power).

### 3. Find Your Serial Port

```bash
npm start list-ports
```

This will show available serial ports. On macOS, it's typically `/dev/cu.usbserial-*` or `/dev/cu.usbmodem*`. On Windows, it's typically `COM3`, `COM4`, etc.

### 4. Flash the ESP32-S3 Firmware

First, make sure you've built and flashed the SmartKnob firmware:

```bash
# From the main project directory
source ~/esp/esp-idf/export.sh
idf.py flash
```

### 5. Test the Connection

```bash
# Basic connection test
npm start connect /dev/cu.usbserial-XXXX

# Test haptics with 12 detents
npm start test-haptics /dev/cu.usbserial-XXXX --detents 12 --strength 1.5

# Test snap detents
npm start test-snaps /dev/cu.usbserial-XXXX --detents 24 --strength 2.0

# Test end stops
npm start test-endstops /dev/cu.usbserial-XXXX --first 30 --second 330

# Test temperature monitoring
npm start test-temperature /dev/cu.usbserial-XXXX --warning 40 --critical 50
```

## 📋 Available Commands

### `list-ports`
Lists all available serial ports.

### `connect <port>`
Connects to the device and listens for incoming events.

### `test-haptics <port>`
Tests basic haptic detents configuration.

**Options:**
- `--detents <count>`: Number of detents (default: 12)
- `--strength <value>`: Haptic strength (default: 1.5)
- `--angle <degrees>`: Starting angle (default: 0)

### `test-snaps <port>`
Tests snap detents functionality.

**Options:**
- `--detents <count>`: Number of detents (default: 24)
- `--strength <value>`: Haptic strength (default: 2.0)

### `test-endstops <port>`
Tests end stop functionality.

**Options:**
- `--first <degrees>`: First end stop angle (default: 30)
- `--second <degrees>`: Second end stop angle (default: 330)
- `--detents <count>`: Number of detents (default: 12)

### `test-temperature <port>`
Tests temperature monitoring configuration.

**Options:**
- `--warning <temp>`: Warning temperature in °C (default: 40)
- `--critical <temp>`: Critical temperature in °C (default: 50)

## 📨 Message Protocol

The application communicates using Protocol Buffers over UART with the following framing:

```
[START_BYTE][MESSAGE_TYPE][PAYLOAD_LENGTH][PAYLOAD][CHECKSUM][END_BYTE]
```

- **START_BYTE**: `0xAA`
- **MESSAGE_TYPE**: Protocol Buffer message type identifier
- **PAYLOAD_LENGTH**: Length of Protocol Buffer payload
- **PAYLOAD**: Encoded Protocol Buffer message
- **CHECKSUM**: XOR checksum of message type + payload length + payload
- **END_BYTE**: `0x55`

## 🔧 Troubleshooting

### Connection Issues

1. **Port not found**: Make sure the FTDI programmer is connected and drivers are installed
2. **Permission denied**: On Linux/macOS, you may need to add your user to the `dialout` group
3. **Device not responding**: Check that the ESP32-S3 is powered and the firmware is flashed

### Message Issues

1. **Checksum errors**: Usually indicates a wiring problem or baud rate mismatch
2. **Decode errors**: The Protocol Buffer definitions might be out of sync
3. **No events**: Make sure the ESP32-S3 firmware is running and the motor is initialized

### Hardware Issues

1. **No power**: Ensure the ESP32-S3 is powered via USB or external power
2. **Wrong pins**: Double-check the TX/RX connections (they should be crossed)
3. **Baud rate**: The default is 115200 baud - make sure your FTDI supports this

## 🎯 Expected Behavior

### Haptics Test
- You should feel detents as you rotate the knob
- Console will show angle change events every 50ms
- Detent reached events when crossing detent boundaries

### Snap Test
- Knob should snap to detent positions
- Console will show snap point reached events
- Stronger haptic feedback compared to regular detents

### End Stops Test
- Knob should stop at the configured angles
- Console will show end stop reached events
- Opposing torque when trying to go past end stops

### Temperature Test
- Console will show temperature readings every second
- Temperature status changes (Normal/Warning/Critical/Cooldown)

## 🔍 Debugging

Enable verbose logging by setting the environment variable:

```bash
DEBUG=* npm start connect /dev/cu.usbserial-XXXX
```

This will show detailed information about message parsing and Protocol Buffer decoding.

## 📚 Protocol Buffer Messages

The application supports the following message types:

### Incoming (ESP32-S3 → Host)
- `AngleChangeEvent`: Continuous angle updates
- `DetentReachedEvent`: When reaching detent positions
- `SnapPointReachedEvent`: When reaching snap points
- `EndStopReachedEvent`: When hitting end stops
- `SystemStartupEvent`: System initialization status
- `TemperatureChangeEvent`: Temperature readings and status

### Outgoing (Host → ESP32-S3)
- `HapticsConfig`: Configure detents, snaps, end stops, strength
- `LightingConfig`: Configure LED ring (future feature)
- `TemperatureConfig`: Configure temperature thresholds

## 🤝 Contributing

Feel free to add new test commands or improve the existing ones. The application is designed to be extensible for testing new features as they're added to the SmartKnob firmware.
