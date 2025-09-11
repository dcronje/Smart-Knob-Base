#!/usr/bin/env node

const { ApolloClient, InMemoryCache, gql } = require('@apollo/client');
const { createHttpLink } = require('apollo-link-http');
const fetch = require('node-fetch');

// GraphQL client setup
const link = createHttpLink({
  uri: 'http://localhost:4000/graphql',
  fetch
});

const client = new ApolloClient({
  link,
  cache: new InMemoryCache()
});

// GraphQL queries and mutations
const GET_AVAILABLE_PORTS = gql`
  query GetAvailablePorts {
    availablePorts
  }
`;

const CONNECT_SMARTKNOB = gql`
  mutation ConnectSmartKnob($deviceId: String!, $port: String!, $baudRate: Int) {
    connectSmartKnob(deviceId: $deviceId, port: $port, baudRate: $baudRate) {
      success
      message
      error
    }
  }
`;

const GET_DEVICE_STATUS = gql`
  query GetDeviceStatus($deviceId: String) {
    deviceStatus(deviceId: $deviceId) {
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
`;

async function debugConnection() {
  try {
    console.log('🔍 [DEBUG] Starting Smart Knob connection debug...\n');
    
    // Step 1: Test GraphQL connection
    console.log('1️⃣ [DEBUG] Testing GraphQL connection...');
    const portsResult = await client.query({
      query: GET_AVAILABLE_PORTS
    });
    console.log('✅ [DEBUG] GraphQL service is accessible');
    console.log('📋 [DEBUG] Available ports:', portsResult.data.availablePorts);
    
    if (portsResult.data.availablePorts.length === 0) {
      console.log('❌ [DEBUG] No serial ports found. Make sure your Smart Knob is connected.');
      return;
    }
    
    // Step 2: Find Smart Knob port
    console.log('\n2️⃣ [DEBUG] Looking for Smart Knob port...');
    const smartKnobPorts = portsResult.data.availablePorts.filter(port => 
      port.includes('usb') || port.includes('tty') || port.includes('COM')
    );
    
    if (smartKnobPorts.length === 0) {
      console.log('❌ [DEBUG] No suitable ports found for Smart Knob');
      return;
    }
    
    const selectedPort = smartKnobPorts[0];
    console.log(`✅ [DEBUG] Selected port: ${selectedPort}`);
    
    // Step 3: Connect to Smart Knob
    console.log('\n3️⃣ [DEBUG] Connecting to Smart Knob...');
    const connectResult = await client.mutate({
      mutation: CONNECT_SMARTKNOB,
      variables: {
        deviceId: 'smartknob-1',
        port: selectedPort,
        baudRate: 115200
      }
    });
    
    if (connectResult.data.connectSmartKnob.success) {
      console.log('✅ [DEBUG] Successfully connected to Smart Knob!');
      console.log('📨 [DEBUG] Message:', connectResult.data.connectSmartKnob.message);
      
      // Step 4: Wait a bit and check device status
      console.log('\n4️⃣ [DEBUG] Waiting 3 seconds for data...');
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const statusResult = await client.query({
        query: GET_DEVICE_STATUS,
        variables: { deviceId: 'smartknob-1' }
      });
      
      console.log('📊 [DEBUG] Device status:', JSON.stringify(statusResult.data.deviceStatus, null, 2));
      
      if (statusResult.data.deviceStatus.connected) {
        console.log('🎉 [DEBUG] Smart Knob is connected and ready!');
        console.log('📡 [DEBUG] You should now see events in your GraphQL service logs');
        console.log('🔍 [DEBUG] Check the console output for UART and device logs');
      } else {
        console.log('⚠️ [DEBUG] Device shows as disconnected - check UART connection');
      }
      
    } else {
      console.log('❌ [DEBUG] Failed to connect to Smart Knob');
      console.log('❌ [DEBUG] Error:', connectResult.data.connectSmartKnob.error);
    }
    
  } catch (error) {
    console.error('❌ [DEBUG] Error during debug:', error.message);
    if (error.message.includes('ECONNREFUSED')) {
      console.log('💡 [DEBUG] Make sure your GraphQL service is running on port 4000');
    }
  }
}

debugConnection();
