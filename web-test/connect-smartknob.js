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

// GraphQL mutations
const CONNECT_SMARTKNOB = gql`
  mutation ConnectSmartKnob($deviceId: String!, $port: String!, $baudRate: Int) {
    connectSmartKnob(deviceId: $deviceId, port: $port, baudRate: $baudRate) {
      success
      message
      error
    }
  }
`;

const GET_AVAILABLE_PORTS = gql`
  query GetAvailablePorts {
    availablePorts
  }
`;

const SUBSCRIBE_EVENTS = gql`
  subscription SubscribeToEvents {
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
`;

async function main() {
  try {
    console.log('🔍 Getting available serial ports...');
    
    // Get available ports
    const portsResult = await client.query({
      query: GET_AVAILABLE_PORTS
    });
    
    console.log('Available ports:', portsResult.data.availablePorts);
    
    // Look for common Smart Knob ports
    const smartKnobPorts = portsResult.data.availablePorts.filter(port => 
      port.includes('usb') || port.includes('tty') || port.includes('COM')
    );
    
    if (smartKnobPorts.length === 0) {
      console.log('❌ No suitable ports found. Make sure your Smart Knob is connected.');
      return;
    }
    
    console.log('📡 Connecting to Smart Knob...');
    
    // Connect to the first available port
    const connectResult = await client.mutate({
      mutation: CONNECT_SMARTKNOB,
      variables: {
        deviceId: 'smartknob-1',
        port: smartKnobPorts[0],
        baudRate: 115200
      }
    });
    
    if (connectResult.data.connectSmartKnob.success) {
      console.log('✅', connectResult.data.connectSmartKnob.message);
      console.log('🎉 Smart Knob connected! You should now see events in your GraphQL service.');
      console.log('📊 Check your GraphQL playground at http://localhost:4000/graphql');
      console.log('🔍 Try this subscription query:');
      console.log(`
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
  }
}
      `);
    } else {
      console.log('❌', connectResult.data.connectSmartKnob.error);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.message.includes('ECONNREFUSED')) {
      console.log('💡 Make sure your GraphQL service is running on port 4000');
    }
  }
}

main();
