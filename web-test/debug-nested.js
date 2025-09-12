#!/usr/bin/env node

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { NanopbDecoder } = require('./api/nanopb-decoder.js');

class DetailedDebugDecoder extends NanopbDecoder {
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
  
  readBytes(length) {
    console.log(`🔍 [DEBUG] Reading ${length} bytes at pos ${this.pos}`);
    if (this.pos + length > this.buffer.length) {
      console.log(`❌ [DEBUG] Not enough bytes, buffer length: ${this.buffer.length}, pos: ${this.pos}, requested: ${length}`);
      return Buffer.alloc(0);
    }
    
    const result = this.buffer.slice(this.pos, this.pos + length);
    console.log(`🔍 [DEBUG] Read bytes:`, result.toString('hex'));
    this.pos += length;
    console.log(`🔍 [DEBUG] New pos: ${this.pos}`);
    return result;
  }
}

function debugNestedMessage() {
  console.log('🔍 Debugging nested message structure...');
  
  const decoder = new DetailedDebugDecoder();
  
  // Test the first message from logs
  const hex = "0a0608015202100a4f";
  console.log(`🔍 Testing hex: ${hex}`);
  
  const buffer = Buffer.from(hex, 'hex');
  console.log(`📦 Buffer:`, buffer);
  console.log(`📦 Buffer length: ${buffer.length}`);
  
  console.log('\n🔍 Expected structure:');
  console.log('0x0a = 10 = field 1, wire type 2 (length-delimited)');
  console.log('0x06 = length 6');
  console.log('0x08 = field 1, wire type 0 (varint) - protocol_version');
  console.log('0x01 = value 1');
  console.log('0x52 = field 10, wire type 2 (length-delimited) - motor_calibration_event');
  console.log('0x02 = length 2');
  console.log('0x10 = field 2, wire type 0 (varint) - state');
  console.log('0x0a = value 10');
  console.log('0x4f = field 9, wire type 7 (invalid!)');
  
  console.log('\n🧪 Testing with detailed debug decoder:');
  try {
    const result = decoder.decodeFromSmartKnob(buffer);
    console.log(`✅ Result:`, JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(`❌ Error:`, error.message);
  }
}

debugNestedMessage();
