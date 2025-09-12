#!/usr/bin/env node

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { NanopbDecoder } = require('./api/nanopb-decoder.js');

class DebugNanopbDecoder extends NanopbDecoder {
  readVarint() {
    let result = 0;
    let shift = 0;
    
    console.log(`🔍 [DEBUG] Reading varint at pos ${this.pos}, buffer length ${this.buffer.length}`);
    
    while (this.pos < this.buffer.length) {
      const byte = this.buffer[this.pos++];
      console.log(`🔍 [DEBUG] Byte at pos ${this.pos-1}: 0x${byte.toString(16).padStart(2, '0')} (${byte})`);
      result |= (byte & 0x7F) << shift;
      
      if ((byte & 0x80) === 0) {
        console.log(`🔍 [DEBUG] End of varint, result: ${result}`);
        break;
      }
      
      shift += 7;
    }
    
    return result;
  }
}

function debugHexMessage() {
  console.log('🔍 Debugging hex message parsing...');
  
  const decoder = new DebugNanopbDecoder();
  
  // Test the first message from logs
  const hex = "0a0608015202100a4f";
  console.log(`🔍 Testing hex: ${hex}`);
  
  const buffer = Buffer.from(hex, 'hex');
  console.log(`📦 Buffer:`, buffer);
  console.log(`📦 Buffer length: ${buffer.length}`);
  
  // Manually parse the first few bytes to understand the structure
  console.log('\n🔍 Manual byte analysis:');
  for (let i = 0; i < buffer.length; i++) {
    const byte = buffer[i];
    console.log(`Byte ${i}: 0x${byte.toString(16).padStart(2, '0')} (${byte})`);
  }
  
  console.log('\n🔍 Expected structure:');
  console.log('0x0a = 10 = field 1, wire type 2 (length-delimited)');
  console.log('0x06 = length 6');
  console.log('0x08 = field 1, wire type 0 (varint)');
  console.log('0x01 = value 1');
  console.log('0x52 = field 10, wire type 2 (length-delimited)');
  console.log('0x02 = length 2');
  console.log('0x10 = field 2, wire type 0 (varint)');
  console.log('0x0a = value 10');
  console.log('0x4f = field 9, wire type 7 (invalid!)');
  
  console.log('\n🧪 Testing with debug decoder:');
  try {
    const result = decoder.decodeFromSmartKnob(buffer);
    console.log(`✅ Result:`, JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(`❌ Error:`, error.message);
  }
}

debugHexMessage();
