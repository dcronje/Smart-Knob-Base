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

// GraphQL queries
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

const GET_ALL_DEVICES = gql`
  query GetAllDevices {
    allDevices {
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

async function testConnection() {
  try {
    console.log('🔍 [TEST] Checking Smart Knob connection status...\n');
    
    // Check all devices
    console.log('1️⃣ [TEST] Getting all devices...');
    const allDevicesResult = await client.query({
      query: GET_ALL_DEVICES
    });
    
    console.log('📊 [TEST] All devices:', JSON.stringify(allDevicesResult.data.allDevices, null, 2));
    
    if (allDevicesResult.data.allDevices.length === 0) {
      console.log('❌ [TEST] No devices found. The auto-connect may not have worked.');
      console.log('💡 [TEST] Make sure your Smart Knob is connected via USB and restart the GraphQL service.');
      return;
    }
    
    // Check specific device
    const deviceId = allDevicesResult.data.allDevices[0].deviceId;
    console.log(`\n2️⃣ [TEST] Checking device: ${deviceId}`);
    
    const deviceResult = await client.query({
      query: GET_DEVICE_STATUS,
      variables: { deviceId }
    });
    
    const device = deviceResult.data.deviceStatus;
    console.log('📊 [TEST] Device status:', JSON.stringify(device, null, 2));
    
    if (device.connected) {
      console.log('✅ [TEST] Smart Knob is connected!');
      console.log(`📡 [TEST] Port: ${device.port}`);
      console.log(`🕐 [TEST] Last seen: ${device.lastSeen}`);
      
      if (device.currentAngle !== null) {
        console.log(`🔄 [TEST] Current angle: ${device.currentAngle}`);
      }
      if (device.temperature !== null) {
        console.log(`🌡️ [TEST] Temperature: ${device.temperature}°C`);
      }
      
      console.log('\n🎉 [TEST] Smart Knob is working! You should see events in the GraphQL service logs.');
    } else {
      console.log('❌ [TEST] Smart Knob shows as disconnected');
      console.log('💡 [TEST] Check the GraphQL service logs for connection errors');
    }
    
  } catch (error) {
    console.error('❌ [TEST] Error during test:', error.message);
    if (error.message.includes('ECONNREFUSED')) {
      console.log('💡 [TEST] Make sure your GraphQL service is running on port 4000');
    }
  }
}

testConnection();
