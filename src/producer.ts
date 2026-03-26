import fastify from 'fastify';
import { Queue } from 'bullmq';
import { connection, QUEUE_NAME, ModerationJobData } from './queue';

const server = fastify();

// Tworzymy instancję kolejki, przekazując obiekt 'connection' z queue.ts
const moderationQueue = new Queue<ModerationJobData>(QUEUE_NAME, { 
  connection 
});

server.post<{ Body: ModerationJobData }>('/analyze', async (request, reply) => {
  const { text, callbackUrl } = request.body;

  if (!text) {
    return reply.status(400).send({ error: 'Pole "text" jest wymagane.' });
  }

  try {
    // Dodajemy zadanie do Redis
    const job = await moderationQueue.add('analyze-text', { 
      text, 
      callbackUrl 
    });

    return { 
      status: 'Accepted', 
      jobId: job.id,
      info: 'Zadanie zostało dodane do kolejki.' 
    };
  } catch (err) {
    server.log.error(err);
    return reply.status(500).send({ error: 'Błąd podczas dodawania do kolejki.' });
  }
});

const start = async () => {
  try {
    // 0.0.0.0 jest ważne dla Dockera!
    await server.listen({ port: 3000, host: '0.0.0.0' });
    console.log('🚀 API Producer gotowy na http://localhost:3000');
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();