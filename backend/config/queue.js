const { Queue, QueueEvents } = require("bullmq");
const { createRedisConnection } = require("./redis");

const connection = createRedisConnection();

const FILE_PROCESSING_QUEUE_NAME = "file-processing";

const fileProcessingQueue = new Queue(FILE_PROCESSING_QUEUE_NAME, {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 2000 },
    removeOnComplete: { age: 60 * 60, count: 1000 },
    removeOnFail: { age: 24 * 60 * 60, count: 1000 },
  },
});

const fileProcessingQueueEvents = new QueueEvents(FILE_PROCESSING_QUEUE_NAME, {
  connection,
});

module.exports = {
  FILE_PROCESSING_QUEUE_NAME,
  fileProcessingQueue,
  fileProcessingQueueEvents,
};

