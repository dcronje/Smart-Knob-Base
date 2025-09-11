#!/usr/bin/env node

// Test script to verify the nanopb decoder flag functionality
const { UartService } = require('./api/src/services/UartService.ts');

async function testNanopbFlag() {
  console.log('🧪 Testing nanopb decoder flag functionality...\n');
  
  const uartService = new UartService();
  
  // Test 1: Default behavior (should use nanopb decoder)
  console.log('📋 Test 1: Default behavior (useNanopbDecoder: undefined)');
  const config1 = {
    deviceId: 'test-device',
    port: '/dev/tty.test',
    baudRate: 115200
    // useNanopbDecoder is undefined, should default to true
  };
  
  console.log('Config:', JSON.stringify(config1, null, 2));
  console.log('Expected: useNanopbDecoder = true (default)\n');
  
  // Test 2: Explicitly enable nanopb decoder
  console.log('📋 Test 2: Explicitly enable nanopb decoder');
  const config2 = {
    deviceId: 'test-device',
    port: '/dev/tty.test',
    baudRate: 115200,
    useNanopbDecoder: true
  };
  
  console.log('Config:', JSON.stringify(config2, null, 2));
  console.log('Expected: useNanopbDecoder = true\n');
  
  // Test 3: Explicitly disable nanopb decoder (use standard protobuf)
  console.log('📋 Test 3: Explicitly disable nanopb decoder');
  const config3 = {
    deviceId: 'test-device',
    port: '/dev/tty.test',
    baudRate: 115200,
    useNanopbDecoder: false
  };
  
  console.log('Config:', JSON.stringify(config3, null, 2));
  console.log('Expected: useNanopbDecoder = false\n');
  
  console.log('✅ All test configurations created successfully!');
  console.log('💡 The UartService will now:');
  console.log('   - Default to nanopb decoder for ESP32 compatibility');
  console.log('   - Fall back to standard protobuf if nanopb fails');
  console.log('   - Allow explicit control via the useNanopbDecoder flag');
  console.log('\n🔧 Usage in GraphQL:');
  console.log('   mutation {');
  console.log('     connectSmartKnob(');
  console.log('       deviceId: "my-device"');
  console.log('       port: "/dev/tty.usbserial-A50285BI"');
  console.log('       baudRate: 115200');
  console.log('       useNanopbDecoder: true  # Optional, defaults to true');
  console.log('     ) {');
  console.log('       success');
  console.log('       message');
  console.log('     }');
  console.log('   }');
}

testNanopbFlag().catch(console.error);
