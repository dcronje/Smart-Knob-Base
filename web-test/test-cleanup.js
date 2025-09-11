#!/usr/bin/env node

// Test script to verify graceful shutdown works
console.log('🧪 Testing graceful shutdown...');

// Simulate the cleanup process
const cleanup = async () => {
  console.log('🔄 [TEST] Starting graceful shutdown...');
  
  // Set a timeout to force exit if cleanup takes too long
  const timeout = setTimeout(() => {
    console.log('⚠️ [TEST] Cleanup timeout reached, forcing exit');
    process.exit(1);
  }, 5000); // 5 second timeout
  
  try {
    console.log('🔌 [TEST] Disconnecting devices...');
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate disconnect
    
    console.log('🔄 [TEST] Closing server...');
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate server close
    
    clearTimeout(timeout);
    console.log('✅ [TEST] Graceful shutdown complete');
    process.exit(0);
  } catch (error) {
    clearTimeout(timeout);
    console.error('❌ [TEST] Error during cleanup:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

console.log('✅ [TEST] Cleanup handlers registered');
console.log('💡 [TEST] Press Ctrl+C to test graceful shutdown');
console.log('💡 [TEST] The process should exit cleanly within 5 seconds');

// Keep the process running
setInterval(() => {
  console.log('⏰ [TEST] Process still running...');
}, 2000);
