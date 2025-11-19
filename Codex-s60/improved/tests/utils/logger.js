const fs = require('fs');
const path = require('path');

const RESULTS_DIR = path.join(__dirname, '..', '..', 'results');
const LOGS_DIR = path.join(__dirname, '..', '..', 'logs');

function ensureDirs() {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });
  fs.mkdirSync(LOGS_DIR, { recursive: true });
}

async function writeScenarioResult(result) {
  ensureDirs();
  const filePath = path.join(RESULTS_DIR, `${result.scenarioId}.improved.json`);
  await fs.promises.writeFile(filePath, JSON.stringify(result, null, 2), 'utf-8');
}

async function appendLog(message) {
  ensureDirs();
  const ts = new Date().toISOString();
  const line = `[${ts}] ${message}\n`;
  await fs.promises.appendFile(path.join(LOGS_DIR, 'improved.log'), line, 'utf-8');
}

module.exports = { writeScenarioResult, appendLog };
