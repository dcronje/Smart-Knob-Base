#!/usr/bin/env node

/**
 * Example script showing how to use the SmartKnobTester class programmatically
 */

import { SmartKnobTester } from './index.js';

async function runExample() {
    const tester = new SmartKnobTester();
    
    try {
        console.log('🚀 Initializing SmartKnob Tester...');
        await tester.initialize();
        
        // Connect to device (replace with your actual port)
        const port = '/dev/cu.usbserial-XXXX'; // Update this!
        console.log(`🔌 Connecting to ${port}...`);
        await tester.connect(port);
        
        // Wait a moment for connection to stabilize
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        console.log('🎛️  Testing different haptic configurations...');
        
        // Test 1: Basic detents
        console.log('\n📋 Test 1: Basic Detents (12 detents, strength 1.5)');
        await tester.sendHapticsConfig({
            angle: 0,
            detent_count: 12,
            strength: 1.5,
            snap_detents: false
        });
        
        await new Promise(resolve => setTimeout(resolve, 5000));
        
        // Test 2: Snap detents
        console.log('\n⚡ Test 2: Snap Detents (24 detents, strength 2.0)');
        await tester.sendHapticsConfig({
            angle: 0,
            detent_count: 24,
            strength: 2.0,
            snap_detents: true
        });
        
        await new Promise(resolve => setTimeout(resolve, 5000));
        
        // Test 3: End stops
        console.log('\n🛑 Test 3: End Stops (30° and 330°, 12 detents)');
        await tester.sendHapticsConfig({
            angle: 0,
            detent_count: 12,
            strength: 2.0,
            first_end_stop: 30,
            second_end_stop: 330,
            snap_detents: false
        });
        
        await new Promise(resolve => setTimeout(resolve, 5000));
        
        // Test 4: Temperature configuration
        console.log('\n🌡️  Test 4: Temperature Configuration');
        await tester.sendTemperatureConfig({
            warning_temp: 35.0,
            critical_temp: 45.0,
            auto_shutdown: true
        });
        
        console.log('\n✅ All tests completed! Listening for events...');
        console.log('Press Ctrl+C to stop');
        
        // Keep running to listen for events
        process.on('SIGINT', async () => {
            await tester.disconnect();
            process.exit(0);
        });
        
        await new Promise(() => {}); // Wait indefinitely
        
    } catch (error) {
        console.error('❌ Example failed:', error.message);
        process.exit(1);
    }
}

// Run the example
runExample();
