const queue = []
const { scanFile } = require('../scanner')
const { saveResult } = require('../db')
const logger = require('../utils/logger');

function enqueue(task) {
    queue.push(task)
}

async function worker() {
    while (true) {
        const task = queue.shift()
        if (task) {
            logger.log(`Scanning ${task.id}...`)
            try {
                const result = await scanFile(task.path)
                await saveResult(task.id, result)
                logger.log(`Scan completed for ${task.id}`)
            } catch (error) {
                logger.error(`Error scanning ${task.id}: ${error.message}`)
                await saveResult(task.id, 'failed')
            }
        }
        await new Promise((resolve) => setTimeout(resolve, 1000))
    }
}

worker();

module.exports = { enqueue }
