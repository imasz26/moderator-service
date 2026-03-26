import { ConnectionOptions } from 'bullmq';
import dotenv from 'dotenv';

dotenv.config();

export const connection: ConnectionOptions = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
};

export const QUEUE_NAME = 'moderation-queue';

// Interfejs danych, które przesyłamy w kolejce
export interface ModerationJobData {
  text: string;
  callbackUrl?: string;
}
