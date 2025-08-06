const { Queue } = require('bullmq');
const Redis = require('ioredis');

const connection = new Redis({ maxRetriesPerRequest: null, });

const scanQueue = new Queue('scanQueue', { connection, 
    defaultJobOptions: {
        attempts: 3,
        backoff: {
            type: 'exponential',
            delay: 1000,
        },
        removeOnComplete: true,
        removeOnFail: true,
    }
});

async function enqueue(task) {
    await scanQueue.add('scan', task);
    console.log('[BULLMQ] Enqueued task: ${task.id}')
}

module.exports = { enqueue }