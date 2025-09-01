#!/usr/bin/env node

const https = require('https');

function testAPI() {
  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/products',
    method: 'GET',
    rejectUnauthorized: false
  };

  const req = https.request(options, (res) => {
    let data = '';

    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      try {
        const response = JSON.parse(data);
        console.log('✅ API Response:', JSON.stringify(response, null, 2));
        
        if (response.products) {
          console.log(`✅ Found ${response.products.length} products`);
          response.products.forEach((product, index) => {
            console.log(`  ${index + 1}. ${product.name} - $${product.price}`);
          });
        } else {
          console.log('❌ No products found in response');
        }
      } catch (error) {
        console.log('❌ Error parsing JSON:', error.message);
        console.log('Raw response:', data);
      }
    });
  });

  req.on('error', (error) => {
    console.error('❌ API request failed:', error.message);
  });

  req.end();
}

testAPI();