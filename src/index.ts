import express from 'express';
import dotenv from 'dotenv';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { corsMiddleware } from './middleware/corsConfig';
import { errorHandler } from './middleware/errorHandler';
import routes from './routes';
import { prisma } from './database/connection';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(corsMiddleware);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined'));

const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { success: false, error: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests' },
});

app.use('/api', generalLimiter);
app.use('/api', routes);

app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ success: true, message: 'Server is healthy', timestamp: new Date().toISOString(), database: 'connected' });
  } catch {
    res.status(500).json({ success: false, message: 'Database connection failed' });
  }
});

app.use(errorHandler);

async function startServer() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully');
    app.listen(PORT, () => {
      console.log(`🚀 Intellorium API running at http://localhost:${PORT}`);
      console.log(`📚 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  console.log('Server shut down gracefully');
  process.exit(0);
});

export default app;
