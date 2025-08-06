const { Worker } = require('bullmq');
const Redis = require('ioredis');
const { scanFile } = require('../scanner');
const { saveResult } = require('../db');
const logger = require('../utils/logger');

const connection = new Redis({  maxRetriesPerRequest: null,});

const worker = new Worker(
  'scanQueue',
  async (job) => {
    const { id, path } = job.data;
    logger.log(`🚀 [WORKER] Scanning ${id}...`);
    const result = await scanFile(path);
    await saveResult(id, result);
    logger.log(`✅ [RESULT] ${id} → ${result}`);
  },
  { connection }
);

worker.on('failed', (job, err) => {
    logger.error(`❌ [FAILED] Attempt ${job.attemptsMade}/${job.opts.attempts} for ${job.data.id}: ${err.message}`);
  
    if (job.attemptsMade === job.opts.attempts) {
      logger.error(`☠️  [DEAD] Job moved to dead-letter queue: ${job.id}`);
      // Можем записать в отдельную таблицу, лог или pub/sub
    }
  });
  