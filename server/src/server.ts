// /server/src/server.ts

import 'dotenv/config'; // Load environment variables from .env
import express from 'express';
import cors from 'cors';
import authRouter from './routes/authRouter';
import { authenticate } from './auth/authMiddleware';

// Placeholder for the dynamic route function (to be implemented later in /core/dynamicRouter.ts)
const registerDynamicRoutes = (app: express.Application) => {
  // This function will read /models/*.json and dynamically create all CRUD endpoints.
  console.log('--- Placeholder: Dynamic Route Registration Starting ---');
  // For now, no routes are registered dynamically.
};

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware Setup ---
app.use(cors());
app.use(express.json());

// --- Static Routes ---
app.use('/auth', authRouter);
app.use('/api', authenticate, (req, res, next) => {
    // This middleware ensures all /api routes require authentication
    next();
});

// --- Dynamic Routes ---
// The core functionality of the platform runs here:
registerDynamicRoutes(app); 


// --- Server Start ---
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});