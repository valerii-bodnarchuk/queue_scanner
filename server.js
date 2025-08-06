const http = require('http');
const { handleUpload } = require('./utils/uploadHandler');
const { getStatus } = require('./utils/statusHandler');
const logger = require('./utils/logger');

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'POST' && url.pathname === '/upload') {
    console.log('[REQ]', req.method, url.pathname);
    await handleUpload(req, res);
    return;
  }

  if (req.method === 'GET' && url.pathname.startsWith('/status/')) {
    const id = url.pathname.split('/')[2];
    try {
      getStatus(req, res, id);
    } catch (err) {
      console.error('[FATAL] Error in getStatus:', err.message);
      res.writeHead(500);
      res.end('Internal error');
    }
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(3000, () => {
  logger.log('Server started on http://localhost:3000');
});
