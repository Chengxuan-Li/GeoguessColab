const axios = require('axios');

async function testAuth() {
  const baseURL = 'http://localhost:3000';
  
  console.log('🧪 Testing Authentication Flow...\n');
  
  // Create an axios instance with cookie jar
  const client = axios.create({
    baseURL: `${baseURL}/api`,
    withCredentials: true,
    timeout: 5000
  });
  
  // Test 1: Check if user is authenticated (should be null)
  console.log('1. Testing unauthenticated state...');
  try {
    const response = await client.get('/auth/me');
    console.log('✅ GET /api/auth/me:', response.data);
  } catch (error) {
    console.log('❌ GET /api/auth/me failed:', error.message);
  }
  
  // Test 2: Admin login
  console.log('\n2. Testing admin login...');
  try {
    const response = await client.post('/auth/admin/login', {
      adminPassword: 'admin123'
    });
    console.log('✅ Admin login:', response.data);
    console.log('   Response headers:', response.headers);
  } catch (error) {
    console.log('❌ Admin login failed:', error.response?.data || error.message);
  }
  
  // Test 3: Check if user is now authenticated
  console.log('\n3. Testing authenticated state...');
  try {
    const response = await client.get('/auth/me');
    console.log('✅ GET /api/auth/me (authenticated):', response.data);
  } catch (error) {
    console.log('❌ GET /api/auth/me failed:', error.message);
  }
  
  console.log('\n🏁 Authentication test completed!');
}

testAuth().catch(console.error);
