import { randomUUID } from 'node:crypto';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/error-handler.js';
import accessRoutes from './routes/access-routes.js';
import authRoutes from './routes/auth-routes.js';
import customerRoutes from './routes/customer-routes.js';
import profileRoutes from './routes/profile-routes.js';
import provisioningRoutes from './routes/provisioning-routes.js';

const app = express();

app.disable('x-powered-by');
app.use((request, response, next) => {
  request.id = randomUUID();
  response.setHeader('X-Request-Id', request.id);
  next();
});
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || env.corsOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS.'));
  },
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type', 'x-initialization-proof'],
}));
app.use(express.json({ limit: '32kb', strict: true }));

app.get('/health', (request, response) => {
  response.json({ data: { status: 'ok', requestId: request.id } });
});

app.use('/api/auth', authRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/access', accessRoutes);
app.use('/api/v1/customers', customerRoutes);
app.use('/api/v1/provisioning', provisioningRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;