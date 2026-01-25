import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import scheduleRoutes from './routes/schedules.js';
import postRoutes from './routes/posts.js';
import analyticsRoutes from './routes/analytics.js';
import { errorHandler } from './middleware/errorHandler.js';
import { performanceMonitor } from './middleware/performanceMonitor.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware - CORS configuration for Vercel
const corsOptions = {
    origin: [
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:3000',
        'https://weekwiser.vercel.app',
        'https://weekwiser.vercel.app/',
        /\.vercel\.app$/  // Allow all Vercel preview deployments
    ],
    credentials: true,
    optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.use(express.json());

// Performance monitoring
app.use(performanceMonitor('MarketingTool'));

// Routes
app.use('/api/schedules', scheduleRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/analytics', analyticsRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

// Keep process alive
setInterval(() => { }, 1000);

app.listen(PORT, () => {
    console.log(`✅ Backend server running on http://localhost:${PORT}`);
    console.log(`📊 API available at http://localhost:${PORT}/api`);
});
