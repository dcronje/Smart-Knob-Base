#!/usr/bin/env node

import protobuf from 'protobufjs';

async function testDecode() {
  try {
    console.log('🔍 Loading protobuf definitions...');
    const root = await protobuf.load('./smartknob.proto');
    console.log('✅ Protobuf loaded successfully');
    
    const FromSmartKnob = root.lookupType('PB.FromSmartKnob');
    console.log('✅ FromSmartKnob type found:', FromSmartKnob.name);
    
    // Test with one of the actual messages from your data
    const hexMessage = 'aa051708012a130dd0bcae4315006628c1203e283e3d00a0393fa755';
    const buffer = Buffer.from(hexMessage, 'hex');
    
    console.log('🔍 Testing message:', hexMessage);
    console.log('🔍 Buffer length:', buffer.length);
    
    // Remove start/end bytes
    const protobufBuffer = buffer.slice(1, -1);
    console.log('🔍 Protobuf buffer:', protobufBuffer.toString('hex'));
    console.log('🔍 Protobuf buffer length:', protobufBuffer.length);
    
    // Try to decode
    const message = FromSmartKnob.decode(protobufBuffer);
    console.log('✅ Successfully decoded:', JSON.stringify(message, null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('❌ Stack:', error.stack);
  }
}

testDecode();
