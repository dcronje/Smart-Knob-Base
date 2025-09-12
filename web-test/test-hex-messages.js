#!/usr/bin/env node

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { NanopbDecoder } = require('./api/nanopb-decoder.js');

function testHexMessages() {
  console.log('🔍 Testing hex messages from logs...');
  
  const decoder = new NanopbDecoder();
  
  // Test the specific hex messages from the logs
  const testMessages = [
    {
      name: "Message 1 (Field 9, wire type 7)",
      hex: "0a0608015202100a4f",
      description: "Should be system_startup_event"
    },
    {
      name: "Message 2 (Field 14, wire type 6)", 
      hex: "0a08080152040801103276",
      description: "Should be haptics_configured_event"
    },
    {
      name: "Message 3 (Field 4, wire type 5)",
      hex: "0a08080152040804106425", 
      description: "Should be smartknob_state"
    }
  ];
  
  testMessages.forEach((test, index) => {
    console.log(`\n🧪 Test ${index + 1}: ${test.name}`);
    console.log(`📝 Description: ${test.description}`);
    console.log(`🔍 Hex: ${test.hex}`);
    
    try {
      const buffer = Buffer.from(test.hex, 'hex');
      console.log(`📦 Buffer length: ${buffer.length} bytes`);
      
      const result = decoder.decodeFromSmartKnob(buffer);
      console.log(`✅ Decoded result:`, JSON.stringify(result, null, 2));
      
      if (result.payload) {
        console.log(`🎉 Payload found! Type: ${Object.keys(result.payload)[0]}`);
      } else {
        console.log(`❌ No payload found`);
      }
      
    } catch (error) {
      console.error(`❌ Error decoding:`, error.message);
    }
  });
}

testHexMessages();
