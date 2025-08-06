const { getResult } = require('../db');

function getStatus(req, res, id) {
  console.log('[HTTP] getStatus called with ID:', id);

  const status = getResult(id);
  console.log('[HTTP] Status from DB:', status);

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ id, status }));
}

module.exports = { getStatus };
