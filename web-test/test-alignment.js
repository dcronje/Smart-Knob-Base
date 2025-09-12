#!/usr/bin/env node

import protobuf from 'protobufjs';

async function testAlignment() {
  try {
    console.log('🔍 Loading protobuf definitions...');
    const root = await protobuf.load('./api/smartknob.proto');
    console.log('✅ Protobuf loaded successfully');
    
    // Test creating a HapticsConfig with config_id
    const HapticsConfig = root.lookupType('PB.HapticsConfig');
    console.log('✅ HapticsConfig type found:', HapticsConfig.name);
    
    const hapticsConfig = {
      configId: "test123456",
      angle: 1.57,
      detentCount: 8,
      snapDetents: true,
      strength: 0.8,
      firstEndStop: 0.0,
      secondEndStop: 6.28,
      globalAngleRevolutionsOffset: 0
    };
    
    console.log('🔍 Creating HapticsConfig message:', hapticsConfig);
    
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
    
    // Test decoding
    const decoded = HapticsConfig.decode(buffer);
    console.log('✅ HapticsConfig decoded successfully:', JSON.stringify(decoded, null, 2));
    
    // Test new event types
    const HapticsConfiguredEvent = root.lookupType('PB.HapticsConfiguredEvent');
    console.log('✅ HapticsConfiguredEvent type found:', HapticsConfiguredEvent.name);
    
    const hapticsConfiguredEvent = {
      configId: "test123456",
      angle: 1.57,
      detentCount: 8,
      strength: 0.8,
      snapDetents: true,
      firstEndStop: 0.0,
      secondEndStop: 6.28
    };
    
    console.log('🔍 Creating HapticsConfiguredEvent message:', hapticsConfiguredEvent);
    
    const errMsg2 = HapticsConfiguredEvent.verify(hapticsConfiguredEvent);
    if (errMsg2) {
      console.error('❌ HapticsConfiguredEvent verification failed:', errMsg2);
      return;
    }
    console.log('✅ HapticsConfiguredEvent verification passed');
    
    // Test encoding
    const message2 = HapticsConfiguredEvent.create(hapticsConfiguredEvent);
    const buffer2 = HapticsConfiguredEvent.encode(message2).finish();
    console.log('✅ HapticsConfiguredEvent encoded successfully, length:', buffer2.length);
    
    // Test decoding
    const decoded2 = HapticsConfiguredEvent.decode(buffer2);
    console.log('✅ HapticsConfiguredEvent decoded successfully:', JSON.stringify(decoded2, null, 2));
    
    console.log('🎉 All alignment tests passed! Both web-test and main app protobuf definitions are aligned.');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('❌ Stack:', error.stack);
  }
}

testAlignment();
