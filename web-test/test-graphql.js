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

// Test queries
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

const GET_AVAILABLE_PORTS = gql`
  query GetAvailablePorts {
    availablePorts
  }
`;

async function testGraphQL() {
  try {
    console.log('🧪 Testing GraphQL service...');
    
    // Test 1: Get available ports
    console.log('\n1️⃣ Testing available ports query...');
    const portsResult = await client.query({
      query: GET_AVAILABLE_PORTS
    });
    console.log('✅ Available ports:', portsResult.data.availablePorts);
    
    // Test 2: Get device status
    console.log('\n2️⃣ Testing device status query...');
    const statusResult = await client.query({
      query: GET_DEVICE_STATUS,
      variables: { deviceId: 'smartknob-1' }
    });
    console.log('✅ Device status:', statusResult.data.deviceStatus);
    
    console.log('\n🎉 GraphQL service is working!');
    console.log('📊 You can now use the GraphQL playground at http://localhost:4000/graphql');
    
  } catch (error) {
    console.error('❌ GraphQL test failed:', error.message);
    if (error.message.includes('ECONNREFUSED')) {
      console.log('💡 Make sure your GraphQL service is running:');
      console.log('   cd web-test/api && npm start');
    }
  }
}

testGraphQL();
