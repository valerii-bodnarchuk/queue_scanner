const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const { enqueue } = require('../queue/scanQueue');
const logger = require('./logger');

const uploadDir = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

async function handleUpload(req, res) {
    const id = randomUUID();
    const filePath = path.join(uploadDir, `${id}.txt`);
    const fileStream = fs.createWriteStream(filePath);

    req.pipe(fileStream)

    req.on('end', () => {
        enqueue({ id, path: filePath })
        res.writeHead(200, { 'Content-type': 'application/json' })
        res.end(JSON.stringify({ id }))
        logger.log(`File received and enqueued: ${id}`)
    });

    req.on('error', (err) => {
        logger.error(`Error receiving file: ${err.message}`)
        res.writeHead(500, { 'Content-type': 'application/json' })
        res.end(JSON.stringify({ error: 'Internal server error' }))
    })
}

module.exports = { handleUpload };