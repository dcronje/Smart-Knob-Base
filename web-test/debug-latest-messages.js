#!/usr/bin/env node

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { NanopbDecoder } = require('./api/nanopb-decoder.js');

function debugLatestMessages() {
  console.log('🔍 Debugging latest messages from logs...');
  
  const decoder = new NanopbDecoder();
  
  // Test the latest messages from the logs
  const testMessages = [
    {
      name: "Message 1 (Field 9, wire type 7)",
      hex: "0a0608015202100a4f",
      description: "Should be system_startup_event with wire type 2"
    },
    {
      name: "Message 2 (Field 14, wire type 6)", 
      hex: "0a08080152040801103276",
      description: "Should be haptics_configured_event with wire type 2"
    }
  ];
  
  testMessages.forEach((test, index) => {
    console.log(`\n🧪 Test ${index + 1}: ${test.name}`);
    console.log(`📝 Description: ${test.description}`);
    console.log(`🔍 Hex: ${test.hex}`);
    
    // Manual byte analysis
    const buffer = Buffer.from(test.hex, 'hex');
    console.log(`📦 Buffer:`, buffer);
    console.log(`📦 Buffer length: ${buffer.length}`);
    
    console.log('\n🔍 Manual byte analysis:');
    for (let i = 0; i < buffer.length; i++) {
      const byte = buffer[i];
      const fieldNumber = byte >> 3;
      const wireType = byte & 0x07;
      console.log(`Byte ${i}: 0x${byte.toString(16).padStart(2, '0')} (${byte}) = field ${fieldNumber}, wire type ${wireType}`);
    }
    
    try {
      const result = decoder.decodeFromSmartKnob(buffer);
      console.log(`✅ Decoded result:`, JSON.stringify(result, null, 2));
      
      if (result.payload) {
        console.log(`🎉 Payload found! Type: ${Object.keys(result.payload)[0]}`);
      } else {
        console.log(`❌ No payload found - invalid wire type detected`);
      }
      
    } catch (error) {
      console.error(`❌ Error decoding:`, error.message);
    }
  });
  
  console.log('\n🔍 Analysis:');
  console.log('The C++ code is still generating messages with invalid wire types:');
  console.log('- Wire type 7: Invalid (valid types are 0-5)');
  console.log('- Wire type 6: Invalid (valid types are 0-5)');
  console.log('This means the C++ code needs to be rebuilt and flashed with the new protobuf definitions.');
}

debugLatestMessages();
