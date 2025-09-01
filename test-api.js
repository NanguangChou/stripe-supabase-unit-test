#!/usr/bin/env node

const fetch = require('node-fetch');

async function testProductsAPI() {
  try {
    console.log('Testing products API...');
    
    const response = await fetch('http://localhost:3001/api/products');
    const data = await response.json();
    
    console.log('Response status:', response.status);
    console.log('Response data:', JSON.stringify(data, null, 2));
    
    if (data.products) {
      console.log(`✅ Found ${data.products.length} products`);
      data.products.forEach((product, index) => {
        console.log(`  ${index + 1}. ${product.name} - $${product.price}`);
      });
    } else {
      console.log('❌ No products found or error in response');
    }
  } catch (error) {
    console.error('❌ Error testing products API:', error.message);
  }
}

testProductsAPI();