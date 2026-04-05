// Test API endpoint
async function testAPI() {
  try {
    console.log('Testing GET /api/drivers endpoint...\n');
    
    const response = await fetch('http://localhost:5000/api/drivers');
    const data = await response.json();
    
    console.log('Response status:', response.status);
    console.log('Response data:', JSON.stringify(data, null, 2));
    
    if (data.success) {
      console.log(`\n✅ Success! Found ${data.drivers.length} drivers`);
      data.drivers.forEach((driver, index) => {
        console.log(`\n${index + 1}. ${driver.name}`);
        console.log(`   Email: ${driver.email}`);
        console.log(`   Location: ${driver.location || 'Not set'}`);
        console.log(`   Status: ${driver.driver_status}`);
      });
    } else {
      console.log('\n❌ Error:', data.message);
    }
  } catch (error) {
    console.error('❌ Fetch error:', error.message);
  }
}

testAPI();
