// /server/src/middleware/rbacMiddleware.ts

import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../auth/authMiddleware';
import prisma from '../db/prismaClient';
import { ModelDefinition, loadAllModels } from '../core/schemaLoader';

// Map HTTP method to CRUD operation
const operationMap: { [key: string]: string } = {
  'POST': 'create',
  'GET': 'read',
  'PUT': 'update',
  'DELETE': 'delete',
};

/**
 * Dynamically enforces Role-Based Access Control (RBAC) and Ownership.
 * Must be placed BEFORE the actual CRUD route handler.
 */
export const rbacMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const user = req.user;
  if (!user) {
    return res.status(401).json({ error: 'User not authenticated.' });
  }

  // 1. Identify Model, Operation, and Role
  // The modelName is assumed to be part of the request path (e.g., /api/Product...)
  const modelName = req.params.modelName; 
  const requestedOperation = operationMap[req.method];
  const role = user.roleName;

  if (!modelName || !requestedOperation) {
    return res.status(400).json({ error: 'Invalid API path or method for RBAC check.' });
  }

  // 2. Load Model Definition
  const models = loadAllModels();
  const modelDef = models.get(modelName);

  if (!modelDef) {
    return res.status(404).json({ error: `Model '${modelName}' not found.` });
  }

  const permissions = modelDef.rbac[role] || [];
  
  // 3. Check General CRUD Permission
  const isAuthorized = permissions.includes('all') || permissions.includes(requestedOperation);
  
  if (!isAuthorized) {
    return res.status(403).json({ error: `Role '${role}' is not authorized to '${requestedOperation}' on model '${modelName}'.` });
  }

  // 4. Check Ownership (for PUT/DELETE on single items)
  const isSingleItemRoute = req.params.id;
  const requiresOwnership = (requestedOperation === 'update' || requestedOperation === 'delete') && 
                            !!modelDef.ownerField && 
                            isSingleItemRoute;

  if (requiresOwnership && role !== 'Admin') {
    // We need to fetch the record to verify ownership.
    checkOwnership(req, res, next, modelDef, user.userId);
  } else {
    // Permission is granted (Admin, Read/Create operation, or Update/Delete without ownerField)
    next();
  }
};

// Helper function to handle the async ownership check
async function checkOwnership(req: AuthenticatedRequest, res: Response, next: NextFunction, modelDef: ModelDefinition, userId: number) {
    const recordId = req.params.id;
    const ownerField = modelDef.ownerField as string;

    try {
        // Use Prisma's generic $queryRaw to perform the check
        const rawQuery = `SELECT "${ownerField}" FROM "${modelDef.tableName}" WHERE id = $1`;
        
        const record = await prisma.$queryRawUnsafe(rawQuery, recordId);
        
        // This is a simplified check, adjust for specific ID types/Prisma behavior
        if (Array.isArray(record) && record.length > 0) {
            const recordOwnerId = record[0][ownerField];
            
            // Check if the current user ID matches the record's owner ID
            if (recordOwnerId === userId) {
                next(); // User is the owner, access granted
                return;
            }
        }
        
        return res.status(403).json({ error: 'Access denied: You do not own this record.' });

    } catch (error) {
        console.error('Ownership check error:', error);
        // If the record ID is invalid or other DB error
        return res.status(404).json({ error: 'Record not found or failed ownership check.' });
    }
}