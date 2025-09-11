# Smart Knob GraphQL Integration Setup

This guide will help you connect your ESP32 Smart Knob to the GraphQL service and start receiving events.

## Prerequisites

1. **ESP32 Smart Knob** - Flashed with the latest firmware
2. **GraphQL Service** - Running on port 4000
3. **Node.js** - For running the connection scripts

## Step 1: Start the GraphQL Service

```bash
cd web-test/api
npm install
npm start
```

The service should start on `http://localhost:4000`

## Step 2: Test the GraphQL Service

```bash
cd web-test
node test-graphql.js
```

This will verify that the GraphQL service is running and accessible.

## Step 3: Connect Your Smart Knob

1. **Connect your ESP32** to your computer via USB
2. **Note the port name** (e.g., `/dev/tty.usbserial-A50285BI` on macOS, `COM3` on Windows)
3. **Run the connection script**:

```bash
cd web-test
node connect-smartknob.js
```

This will automatically:
- Find available serial ports
- Connect to your Smart Knob
- Start receiving events

## Step 4: Monitor Events

Once connected, you can monitor events in several ways:

### Option 1: GraphQL Playground
Visit `http://localhost:4000/graphql` and run this subscription:

```graphql
subscription {
  smartknobEvents {
    id
    timestamp
    deviceId
    type
    ... on AngleChangeEvent {
      angle
      globalAngle
    }
    ... on TemperatureChangeEvent {
      temperature
      state
    }
    ... on SystemStartupEvent {
      systemReady
      motorInitialized
    }
  }
}
```

### Option 2: Device Status Query
```graphql
query {
  deviceStatus(deviceId: "smartknob-1") {
    deviceId
    connected
    port
    lastSeen
    currentAngle
    globalAngle
    temperature
    temperatureStatus
    motorEnabled
    systemReady
  }
}
```

### Option 3: Available Ports Query
```graphql
query {
  availablePorts
}
```

## Troubleshooting

### No Events Appearing
1. **Check connection**: Verify the Smart Knob is connected and the port is correct
2. **Check baud rate**: Ensure it's set to 115200
3. **Check ESP32 logs**: Make sure the ESP32 is sending data (you should see UART logs)
4. **Check GraphQL logs**: Look for connection and parsing errors

### Connection Failed
1. **Port permissions**: On Linux/macOS, you might need to add your user to the `dialout` group
2. **Port in use**: Make sure no other application is using the serial port
3. **Wrong port**: Double-check the port name

### Parsing Errors
1. **Protobuf mismatch**: Ensure the ESP32 and GraphQL service are using the same protobuf definitions
2. **Data format**: The service expects binary protobuf data wrapped with 0xAA start and 0x55 end bytes

## Available Mutations

You can control the Smart Knob using these GraphQL mutations:

```graphql
# Connect to device
mutation {
  connectSmartKnob(deviceId: "smartknob-1", port: "/dev/tty.usbserial-A50285BI", baudRate: 115200) {
    success
    message
    error
  }
}

# Disconnect from device
mutation {
  disconnectSmartKnob(deviceId: "smartknob-1") {
    success
    message
    error
  }
}

# Send haptic event
mutation {
  sendHapticEvent(deviceId: "smartknob-1", event: {
    type: "CLICK"
    intensity: 0.8
  }) {
    success
    message
    error
  }
}
```

## Next Steps

Once you have events flowing, you can:
1. **Build a frontend** to visualize the data
2. **Add more event types** to the GraphQL schema
3. **Implement device management** for multiple Smart Knobs
4. **Add data persistence** to store historical events
5. **Create real-time dashboards** using the subscription system

## Support

If you encounter issues:
1. Check the ESP32 serial output for errors
2. Check the GraphQL service logs
3. Verify the protobuf definitions match between ESP32 and GraphQL service
4. Test with a simple serial terminal to verify data is being sent correctly
