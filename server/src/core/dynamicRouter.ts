// /server/src/core/dynamicRouter.ts

import { Application, Router, Request, Response, NextFunction } from 'express';
import { ModelDefinition, loadAllModels } from './schemaLoader';
import { AuthenticatedRequest } from '../auth/authMiddleware';
import { rbacMiddleware } from '../middleware/rbacMiddleware';
import prisma from '../db/prismaClient';

/**
 * Creates a generic CRUD handler factory using Prisma's raw query features.
 * This is simplified, as true dynamic model interaction is complex without code generation.
 * @param modelDef - The definition of the model (Product, Employee, etc.)
 */
const createCrudHandlers = (modelDef: ModelDefinition) => {
    const tableName = modelDef.tableName;
    const modelName = modelDef.name;

    return {
        // GET /api/:modelName (Read - Find Many)
        async findMany(req: Request, res: Response) {
            try {
                // Simplified query - you'd add pagination/filters here
                const records = await prisma.$queryRawUnsafe(`SELECT * FROM "${tableName}"`);
                res.json(records);
            } catch (error) {
                res.status(500).json({ error: `Failed to fetch ${modelName} records.` });
            }
        },

        // GET /api/:modelName/:id (Read - Find One)
        async findOne(req: Request, res: Response) {
            try {
                const id = req.params.id;
                const record = await prisma.$queryRawUnsafe(`SELECT * FROM "${tableName}" WHERE id = $1`, id);
                if (record && Array.isArray(record) && record.length > 0) {
                    res.json(record[0]);
                } else {
                    res.status(404).json({ error: `${modelName} record not found.` });
                }
            } catch (error) {
                res.status(500).json({ error: `Failed to fetch ${modelName} record.` });
            }
        },
        
        // POST /api/:modelName (Create)
        async create(req: AuthenticatedRequest, res: Response) {
            try {
                const data = req.body;
                
                // If the model has an owner field, set it to the current user ID
                if (modelDef.ownerField && req.user) {
                    data[modelDef.ownerField] = req.user.userId;
                }
                
                // Construct dynamic INSERT query
                const fields = Object.keys(data).join('", "');
                const values = Object.values(data);
                const valuePlaceholders = values.map((_, i) => `$${i + 1}`).join(', ');
                
                const query = `INSERT INTO "${tableName}" ("${fields}") VALUES (${valuePlaceholders}) RETURNING *`;
                
                const newRecord = await prisma.$queryRawUnsafe(query, ...values);
                
                res.status(201).json(Array.isArray(newRecord) ? newRecord[0] : newRecord);
            } catch (error) {
                console.error('Create error:', error);
                res.status(500).json({ error: `Failed to create ${modelName} record.` });
            }
        },
        // PUT /api/:modelName/:id (Update)
        async update(req: Request, res: Response) { /* ... implementation similar to CREATE ... */ res.status(501).send("Update not yet implemented."); },
        
        // DELETE /api/:modelName/:id (Delete)
        async delete(req: Request, res: Response) { /* ... implementation similar to FIND ONE ... */ res.status(501).send("Delete not yet implemented."); },
    };
};

/**
 * Reads all model definitions and dynamically registers CRUD API routes for each.
 */
export const registerDynamicRoutes = (app: Application) => {
    const models = loadAllModels();
    
    // Clear existing dynamic routes (important for hot-reloading in real scenarios)
    // In a simple Express app, you might just restart the server or manage router layers.
    
    models.forEach((modelDef, modelName) => {
        const router = Router();
        const handlers = createCrudHandlers(modelDef);
        const urlPath = `/${modelDef.tableName}`; // e.g., /api/products

        // Apply RBAC middleware to ALL dynamic routes
        router.use(rbacMiddleware);

        // CRUD Routes
        router.post('/', handlers.create);         // POST /api/products
        router.get('/', handlers.findMany);        // GET  /api/products
        router.get('/:id', handlers.findOne);      // GET  /api/products/:id
        router.put('/:id', handlers.update);      // PUT  /api/products/:id
        router.delete('/:id', handlers.delete);    // DELETE /api/products/:id

        // Attach the generated router to the main app under the /api path
        // Note: The /api prefix and 'authenticate' middleware are handled in server.ts
        app.use(urlPath, router);

        console.log(`✅ Registered Dynamic CRUD Routes for: ${modelName} at /api${urlPath}`);
    });
};