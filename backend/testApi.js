const jwt = require('jsonwebtoken');

async function testGeneration() {
  const token = jwt.sign({ userId: 'test-user-id' }, 'super-secret-key-for-development');
  
  try {
    console.log('Fetching test...');
    const res = await fetch('http://localhost:3001/api/test-gen/generate?module=writing&subType=Academic%20Task%201', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    console.log('Success:', data);
  } catch (err) {
    console.error('Failed:', err.message);
  }
}

testGeneration();
