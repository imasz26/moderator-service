import { Worker, Job } from 'bullmq';
import OpenAI from 'openai';
import { connection, QUEUE_NAME, ModerationJobData } from './queue';
import dotenv from 'dotenv';

dotenv.config();

console.log(`KEY ${process.env.OPENAI_API_KEY}`); // Sprawdzenie, czy klucz jest poprawnie wczytany

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const worker = new Worker<ModerationJobData>(
  QUEUE_NAME,
  async (job: Job<ModerationJobData>) => {
    console.log(`Processing job ${job.id}...`);
    
    try {
      const response = await openai.moderations.create({
        input: job.data.text,
      });

      const result = response.results[0];
      
      // Wyciągamy tylko te kategorie, które są prawdziwe (naruszenia)
      const violations = Object.entries(result.categories)
        .filter(([_, value]) => value === true)
        .map(([key, _]) => key);

      console.log(`✅ Job ${job.id} finished.`);
      console.log(`Result: ${result.flagged ? 'FLAGGED' : 'CLEAN'}`);
      console.log(`Violations: ${violations.join(', ') || 'none'}`);

      // Opcjonalnie: tutaj wyślij axios.post(job.data.callbackUrl, { ... })
    } catch (error) {
      console.error(`❌ Error in job ${job.id}:`, error);
      throw error; // BullMQ ponowi zadanie automatycznie
    }
  },
  { connection }
);

console.log('👷 Worker is waiting for jobs...');