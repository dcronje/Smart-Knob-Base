#!/usr/bin/env node

import protobuf from 'protobufjs';

async function simpleTest() {
  try {
    console.log('🔍 Loading protobuf definitions...');
    const root = await protobuf.load('./api/smartknob.proto');
    console.log('✅ Protobuf loaded successfully');
    
    // Test creating a simple message with just a string field
    const HapticsConfig = root.lookupType('PB.HapticsConfig');
    console.log('✅ HapticsConfig type found:', HapticsConfig.name);
    
    // Check the field definitions
    console.log('🔍 HapticsConfig fields:', HapticsConfig.fields);
    
    // Test with just configId (camelCase)
    const hapticsConfig = {
      configId: "test123456"
    };
    
    console.log('🔍 Creating HapticsConfig with just config_id:', hapticsConfig);
    
    // Verify the message can be created
    const errMsg = HapticsConfig.verify(hapticsConfig);
    if (errMsg) {
      console.error('❌ HapticsConfig verification failed:', errMsg);
      return;
    }
    console.log('✅ HapticsConfig verification passed');
    
    // Test encoding
    const message = HapticsConfig.create(hapticsConfig);
    const buffer = HapticsConfig.encode(message).finish();
    console.log('✅ HapticsConfig encoded successfully, length:', buffer.length);
    console.log('🔍 Encoded buffer (hex):', buffer.toString('hex'));
    
    // Test decoding
    const decoded = HapticsConfig.decode(buffer);
    console.log('✅ HapticsConfig decoded successfully:', JSON.stringify(decoded, null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('❌ Stack:', error.stack);
  }
}

simpleTest();
