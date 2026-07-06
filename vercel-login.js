// Workaround for Korean hostname issue
const os = require('os');
const originalHostname = os.hostname;
os.hostname = () => 'LocalPC';

// Now run vercel
require('child_process').spawn('npx', ['vercel', 'login'], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, COMPUTERNAME: 'LocalPC' }
});
