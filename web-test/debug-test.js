#!/usr/bin/env node

import protobuf from 'protobufjs';

async function debugTest() {
  try {
    console.log('🔍 Loading protobuf definitions...');
    const root = await protobuf.load('./api/smartknob.proto');
    console.log('✅ Protobuf loaded successfully');
    
    // Test creating a simple HapticsConfig with just config_id and angle
    const HapticsConfig = root.lookupType('PB.HapticsConfig');
    console.log('✅ HapticsConfig type found:', HapticsConfig.name);
    
    // Test with minimal fields
    const hapticsConfig = {
      config_id: "test123456",
      angle: 1.57
    };
    
    console.log('🔍 Creating minimal HapticsConfig message:', hapticsConfig);
    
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
    
    // Check if config_id is present
    if (decoded.config_id) {
      console.log('✅ config_id field is present:', decoded.config_id);
    } else {
      console.log('❌ config_id field is missing from decoded message');
    }
    
    // Test with all fields
    const hapticsConfigFull = {
      config_id: "test123456",
      angle: 1.57,
      detent_count: 8,
      snap_detents: true,
      strength: 0.8,
      first_end_stop: 0.0,
      second_end_stop: 6.28,
      global_angle_revolutions_offset: 0
    };
    
    console.log('\n🔍 Creating full HapticsConfig message:', hapticsConfigFull);
    
    const messageFull = HapticsConfig.create(hapticsConfigFull);
    const bufferFull = HapticsConfig.encode(messageFull).finish();
    console.log('✅ Full HapticsConfig encoded successfully, length:', bufferFull.length);
    console.log('🔍 Full encoded buffer (hex):', bufferFull.toString('hex'));
    
    const decodedFull = HapticsConfig.decode(bufferFull);
    console.log('✅ Full HapticsConfig decoded successfully:', JSON.stringify(decodedFull, null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('❌ Stack:', error.stack);
  }
}

debugTest();
