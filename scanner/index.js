const fs = require('fs');
const path = require('path');

async function scanFile(filePath) {
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const filename = path.basename(filePath);
  const content = fs.readFileSync(filePath, 'utf-8');

  const infected = content.includes('malware') || filename.includes('hack');

  return infected ? 'infected' : 'ok';
}

module.exports = { scanFile };
