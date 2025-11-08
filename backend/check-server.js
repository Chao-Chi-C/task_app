// Quick script to check if server is running
const http = require('http');

console.log('🔍 Checking if backend server is running...');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/health',
  method: 'GET',
  timeout: 3000
};

const req = http.request(options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('✅ Backend server is running!');
    console.log('Status:', res.statusCode);
    console.log('Response:', data);
    process.exit(0);
  });
});

req.on('error', (error) => {
  console.log('❌ Backend server is NOT running or not responding');
  console.log('Error:', error.message);
  console.log('\n💡 Try starting the server with: npm.cmd run dev');
  process.exit(1);
});

req.on('timeout', () => {
  console.log('⏱️  Backend server response timeout');
  req.destroy();
  process.exit(1);
});

req.end();

