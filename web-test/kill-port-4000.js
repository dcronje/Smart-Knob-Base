#!/usr/bin/env node

// Script to kill any processes using port 4000
const { exec } = require('child_process');

console.log('🔍 Checking for processes using port 4000...');

exec('lsof -ti:4000', (error, stdout, stderr) => {
  if (error) {
    console.log('✅ No processes found using port 4000');
    return;
  }
  
  const pids = stdout.trim().split('\n').filter(pid => pid);
  
  if (pids.length === 0) {
    console.log('✅ No processes found using port 4000');
    return;
  }
  
  console.log(`🔍 Found ${pids.length} process(es) using port 4000:`, pids);
  
  pids.forEach(pid => {
    console.log(`🔪 Killing process ${pid}...`);
    exec(`kill -9 ${pid}`, (killError, killStdout, killStderr) => {
      if (killError) {
        console.error(`❌ Failed to kill process ${pid}:`, killError.message);
      } else {
        console.log(`✅ Process ${pid} killed successfully`);
      }
    });
  });
  
  setTimeout(() => {
    console.log('✅ Port cleanup complete');
  }, 2000);
});
