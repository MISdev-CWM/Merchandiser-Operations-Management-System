import app from './app.js';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';
import mongoose from 'mongoose';
import './models/Customer.js';
import { ensureRoleDefinitions } from './services/auth-service.js';

await connectDatabase();
await ensureRoleDefinitions();
const server = app.listen(env.port, () => {
  console.log(`Authentication API listening on port ${env.port}.`);
});

async function shutdown(signal) {
  console.log(`${signal} received; closing the server.`);
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));