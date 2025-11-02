// /server/src/routes/adminRouter.ts

import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { ModelDefinition } from '../core/schemaLoader';
// Assuming the main server file has a function to trigger re-registration (or you restart)
// import { restartServerOrReregister } from '../server'; 

const adminRouter = Router();
const MODELS_DIR = path.join(__dirname, '..', '..', 'models');

// GET /admin/models - Lists all currently published models
adminRouter.get('/models', (req: Request, res: Response) => {
    // This uses the same logic as the loader, but just returns the definitions
    const models = fs.readdirSync(MODELS_DIR).filter(f => f.endsWith('.json')).map(file => {
        const content = fs.readFileSync(path.join(MODELS_DIR, file), 'utf-8');
        return JSON.parse(content);
    });
    res.json(models);
});

// POST /admin/models - Publishes a new model
adminRouter.post('/models', async (req: Request, res: Response) => {
    const modelDef: ModelDefinition = req.body;
    
    if (!modelDef || !modelDef.name || !modelDef.fields) {
        return res.status(400).json({ error: 'Model definition must include name and fields.' });
    }

    try {
        // 1. Ensure the /models directory exists
        if (!fs.existsSync(MODELS_DIR)) {
            fs.mkdirSync(MODELS_DIR);
        }

        // 2. Write the model definition to file (Persistence & Source of Truth)
        const fileName = `${modelDef.name}.json`;
        const filePath = path.join(MODELS_DIR, fileName);
        fs.writeFileSync(filePath, JSON.stringify(modelDef, null, 2));

        // 3. Trigger dynamic route registration
        // In a real app, you would need a mechanism to gracefully re-register routes (hot-reload).
        // For this assignment, we'll rely on the simple restart/re-registration logic in server.ts on launch.
        // For a live update, you'd call a function here: restartServerOrReregister(app);
        
        res.status(201).json({ 
            message: `Model '${modelDef.name}' published successfully. Server restart/re-registration required for new routes to be active.`,
            fileName: fileName
        });
        
    } catch (error) {
        console.error('Model publish error:', error);
        res.status(500).json({ error: 'Failed to publish model definition.' });
    }
});

export default adminRouter;