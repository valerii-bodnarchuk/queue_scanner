const Redis = require('ioredis');
const redis = new Redis({
    maxRetriesPerRequest: null,
});

const QUEUE_NAME = 'scanQueue';

async function enqueue(task) {
    await redis.lpush(QUEUE_NAME, JSON.stringify(task));
    console.log(`[REDIS] Enqueued task: ${task.id}`)
}

async function getNextTask() {
    const result = await redis.brpop(QUEUE_NAME, 0)
    return JSON.parse(result[1])
}

module.exports = { enqueue, getNextTask }