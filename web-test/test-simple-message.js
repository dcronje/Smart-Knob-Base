#!/usr/bin/env node

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { NanopbDecoder } = require('./api/nanopb-decoder.js');

function testSimpleMessage() {
  console.log('🔍 Testing with a simple message...');
  
  const decoder = new NanopbDecoder();
  
  // Test with a simple message that should work
  // This is a basic FromSmartKnob message with just protocol_version
  const simpleHex = "0801"; // field 1, wire type 0, value 1
  console.log(`🔍 Testing simple hex: ${simpleHex}`);
  
  const buffer = Buffer.from(simpleHex, 'hex');
  console.log(`📦 Buffer:`, buffer);
  
  try {
    const result = decoder.decodeFromSmartKnob(buffer);
    console.log(`✅ Simple message result:`, JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(`❌ Simple message error:`, error.message);
  }
  
  // Test with a message that has both protocol_version and ack
  const ackHex = "080112040801"; // protocol_version=1, ack with nonce=1
  console.log(`\n🔍 Testing ack hex: ${ackHex}`);
  
  const ackBuffer = Buffer.from(ackHex, 'hex');
  console.log(`📦 Ack buffer:`, ackBuffer);
  
  try {
    const ackResult = decoder.decodeFromSmartKnob(ackBuffer);
    console.log(`✅ Ack message result:`, JSON.stringify(ackResult, null, 2));
  } catch (error) {
    console.error(`❌ Ack message error:`, error.message);
  }
}

testSimpleMessage();
