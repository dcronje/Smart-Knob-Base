#!/usr/bin/env node

const { UartService } = require('./api/src/services/UartService');

async function testUartService() {
  console.log('🧪 Testing UART Service...');
  
  const uartService = new UartService();
  
  // Test 1: Get available ports
  console.log('\n1️⃣ Getting available ports...');
  try {
    const ports = await uartService.getAvailablePorts();
    console.log('✅ Available ports:', ports);
  } catch (error) {
    console.log('❌ Error getting ports:', error.message);
  }
  
  // Test 2: Test connection (if ports available)
  const ports = await uartService.getAvailablePorts();
  if (ports.length > 0) {
    console.log('\n2️⃣ Testing connection...');
    const testPort = ports.find(port => port.includes('usb') || port.includes('tty') || port.includes('COM'));
    
    if (testPort) {
      console.log(`🔌 Attempting to connect to ${testPort}...`);
      
      uartService.on('connected', (deviceId) => {
        console.log('✅ Connected to device:', deviceId);
      });
      
      uartService.on('disconnected', (deviceId) => {
        console.log('❌ Disconnected from device:', deviceId);
      });
      
      uartService.on('message', (message) => {
        console.log('📨 Received message:', message);
      });
      
      uartService.on('error', (error) => {
        console.log('❌ UART error:', error.message);
      });
      
      try {
        const success = await uartService.connect({
          deviceId: 'test-device',
          port: testPort,
          baudRate: 115200
        });
        
        if (success) {
          console.log('✅ Connection successful!');
          
          // Wait for a few seconds to see if we get any messages
          console.log('⏳ Waiting for messages (5 seconds)...');
          await new Promise(resolve => setTimeout(resolve, 5000));
          
          // Disconnect
          await uartService.disconnect();
          console.log('🔌 Disconnected');
        } else {
          console.log('❌ Connection failed');
        }
      } catch (error) {
        console.log('❌ Connection error:', error.message);
      }
    } else {
      console.log('❌ No suitable test port found');
    }
  } else {
    console.log('❌ No ports available for testing');
  }
  
  console.log('\n🎉 UART service test complete!');
}

testUartService().catch(console.error);
