// /server/src/core/schemaLoader.ts

import fs from 'fs';
import path from 'path';

const MODELS_DIR = path.join(__dirname, '..', '..', 'models');

// Define the expected structure for a model definition JSON file
export interface ModelDefinition {
  name: string;
  tableName: string;
  fields: Array<{ name: string, type: string, required?: boolean, unique?: boolean }>;
  ownerField?: string;
  rbac: { [role: string]: string[] }; // { "Admin": ["all"], "Manager": ["create", "read"] }
}

/**
 * Reads all published model definition files from the /models directory.
 * @returns A map of modelName to ModelDefinition.
 */
export const loadAllModels = (): Map<string, ModelDefinition> => {
  const models = new Map<string, ModelDefinition>();

  if (!fs.existsSync(MODELS_DIR)) {
    console.warn(`Models directory not found at ${MODELS_DIR}. Skipping dynamic model loading.`);
    return models;
  }

  const modelFiles = fs.readdirSync(MODELS_DIR).filter(file => file.endsWith('.json'));

  for (const file of modelFiles) {
    try {
      const filePath = path.join(MODELS_DIR, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const modelDef: ModelDefinition = JSON.parse(content);
      
      // Basic validation and setting the table name
      if (modelDef.name && modelDef.fields) {
          modelDef.tableName = modelDef.tableName || modelDef.name.toLowerCase() + 's';
          models.set(modelDef.name, modelDef);
      }
    } catch (e) {
      console.error(`Error loading model file ${file}:`, e);
    }
  }

  return models;
};