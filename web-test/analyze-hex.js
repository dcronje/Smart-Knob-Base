#!/usr/bin/env node

function analyzeHexMessage() {
  const hex = "0a0608015202100a4f";
  const buffer = Buffer.from(hex, 'hex');
  
  console.log('🔍 Analyzing hex message:', hex);
  console.log('📦 Buffer:', buffer);
  console.log('📦 Buffer length:', buffer.length);
  
  console.log('\n🔍 Byte-by-byte analysis:');
  for (let i = 0; i < buffer.length; i++) {
    const byte = buffer[i];
    const fieldNumber = byte >> 3;
    const wireType = byte & 0x07;
    console.log(`Byte ${i}: 0x${byte.toString(16).padStart(2, '0')} (${byte}) = field ${fieldNumber}, wire type ${wireType}`);
  }
  
  console.log('\n🔍 Expected structure based on protobuf:');
  console.log('0x0a = 10 = field 1, wire type 2 (length-delimited) - protocol_version');
  console.log('0x06 = 6 = length of nested message');
  console.log('0x08 = 8 = field 1, wire type 0 (varint) - protocol_version value');
  console.log('0x01 = 1 = protocol_version value');
  console.log('0x52 = 82 = field 10, wire type 2 (length-delimited) - motor_calibration_event');
  console.log('0x02 = 2 = length of nested message');
  console.log('0x10 = 16 = field 2, wire type 0 (varint) - state');
  console.log('0x0a = 10 = state value');
  console.log('0x4f = 79 = field 9, wire type 7 (invalid!)');
  
  console.log('\n🔍 The issue:');
  console.log('The last byte 0x4f should be field 9, wire type 7, but wire type 7 is invalid!');
  console.log('This suggests the message is malformed or the decoder is not parsing correctly.');
  
  console.log('\n🔍 Let me check if 0x4f could be part of a longer varint:');
  console.log('0x4f = 79 = 01001111 in binary');
  console.log('If this is part of a varint, the MSB should be 1, but it\'s 0');
  console.log('This means it\'s the last byte of a varint, not the start of a new field');
  
  console.log('\n🔍 Correct interpretation:');
  console.log('0x10 = 16 = field 2, wire type 0 (varint) - state');
  console.log('0x0a = 10 = state value (this is correct)');
  console.log('0x4f = 79 = this should be part of the state value, not a new field!');
  
  console.log('\n🔍 The real issue:');
  console.log('The decoder is treating 0x4f as a new field tag, but it should be part of the state value');
  console.log('This means the varint reading is incorrect or the message structure is wrong');
}

analyzeHexMessage();
