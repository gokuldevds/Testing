// ============================================================
// helpers/globalSetup.js - Runs once before all tests start
// ============================================================
// Clears old result files so the new run starts fresh.

const { clearResults, setCurrentRunId } = require('./index');

async function globalSetup() {
  console.log('\nClearing old test results...');
  clearResults();
  setCurrentRunId(String(Date.now()));
  console.log('Results folder is ready.\n');
}

module.exports = globalSetup;
