require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { errorHandler } = require('./src/middleware/errorHandler');
const initSchema = require('./src/db/init');

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

// Security & logging
app.use(helmet({
  contentSecurityPolicy: false, // Disabled so inline styles in the SPA work
}));
app.use(morgan(isProduction ? 'tiny' : 'dev'));

// CORS — only needed for local dev (frontend on :5173, backend on :5000).
// In production, frontend is served from the same origin so CORS is irrelevant.
app.use(cors({ origin: true, credentials: true }));

app.use(express.json({ limit: '1mb' }));

// ============== API ROUTES ==============
app.use('/api/auth',      require('./src/routes/auth'));
app.use('/api/projects',  require('./src/routes/projects'));
app.use('/api/tasks',     require('./src/routes/tasks'));
app.use('/api/dashboard', require('./src/routes/dashboard'));
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'taskflow-api' }));

// ============== STATIC FRONTEND (production) ==============
// In production, Express serves the built React app from /client/dist
const clientBuildPath = path.join(__dirname, '..', 'client', 'dist');
const fs = require('fs');

if (fs.existsSync(clientBuildPath)) {
  console.log('Serving frontend from', clientBuildPath);
  app.use(express.static(clientBuildPath));

  // SPA fallback — any non-API GET returns index.html so React Router handles routing
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
} else {
  // No build yet (typically local dev). Show a friendly root.
  app.get('/', (req, res) => res.json({
    service: 'TaskFlow API',
    status: 'running',
    note: 'Frontend not built. Run npm run build at project root, or start the client dev server.',
  }));
}

app.use(errorHandler);

// ============== STARTUP ==============
const PORT = process.env.PORT || 5000;

(async () => {
  await initSchema(); // Auto-create tables if they don't exist
  app.listen(PORT, () => {
    console.log(`TaskFlow server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
})();
