import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import allRoutes from './routes/index.js';

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware 
app.use(cors());
app.use(express.json());

// ── API Routes 
app.use('/api', allRoutes);

// ── Health Check 
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── 404 Handler 
app.use((req, res) => {
  res.status(404).json({ status: false, message: `Route ${req.method} ${req.path} not found` });
});

// ── Global Error Handler 
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);
  res.status(500).json({ status: false, message: 'Internal server error' });
});

// ── Start Server 
app.listen(PORT, () => {
  console.log(`server running on http://localhost:${PORT}`);
});