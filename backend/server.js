
import cors from 'cors';
import cookieParser from 'cookie-parser';
import express from 'express';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://login-system-rs7i-22xtql9yw-surendra21.vercel.app'
  ],
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// Connect to MongoDB
app.use(async (request, response, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('Database connection failed:', error);
    response.status(500).json({
      message: 'Database connection failed'
    });
  }
});

app.use('/api/auth', authRoutes);

app.get('/api/health', (request, response) => {
  response.json({
    message: 'Backend is running successfully'
  });
});

export default app;


if (process.env.NODE_ENV !== 'production') {
  const PORT = 3000;

  app.listen(PORT, () => {
    console.log(`Backend server is running on port ${PORT}`);
  });
}