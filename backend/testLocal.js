// Create a direct ts-node script
require('ts-node').register({ transpileOnly: true });

const { generateUniqueTest } = require('./src/services/testGeneratorService');

async function run() {
  try {
    console.log('Running testGeneratorService directly...');
    const result = await generateUniqueTest('test-user-id', 'writing', 'Academic Task 1');
    console.log('Success:', result);
  } catch (err) {
    console.error('Error in generation:', err);
  }
}

run();
