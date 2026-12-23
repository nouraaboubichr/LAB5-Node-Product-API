import swaggerAutogen from 'swagger-autogen';
import { fileURLToPath } from 'node:url';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const generateSwagger = swaggerAutogen({ openapi: '3.0.0' });
const properties = {
  name: { type: 'string', example: 'Écran Samsung' },
  price: { type: 'number', minimum: 0, example: 2500 },
  stock: { type: 'integer', minimum: 0, example: 20 }
};
const document = {
  info: { title: 'Product API - LAB 5', version: '1.0.0', description: 'Documentation REST de gestion des produits' },
  servers: [{ url: '/', description: 'Serveur local' }],
  tags: [{ name: 'Products', description: 'Gestion des produits' }],
  components: {
    schemas: {
      ProductInput: { type: 'object', required: ['name', 'price', 'stock'], properties },
      ProductPatch: { type: 'object', properties },
      Product: { allOf: [{ $ref: '#/components/schemas/ProductInput' }, { type: 'object', properties: { id: { type: 'integer', example: 1 } } }] }
    }
  }
};

const previousDirectory = process.cwd();
try {
  process.chdir(fileURLToPath(new URL('.', import.meta.url)));
  mkdirSync('src/docs', { recursive: true });
  const result = await generateSwagger('./src/docs/swagger-output.json', ['./src/server.js'], structuredClone(document));
  if (!result || result.success === false) throw new Error('Échec de génération Swagger');
  // Swagger-autogen interprets schemas as examples by default.
  // Preserve the explicit OpenAPI schemas and normalize the collection path.
  const outputPath = 'src/docs/swagger-output.json';
  const spec = JSON.parse(readFileSync(outputPath, 'utf8'));
  spec.components = { ...(spec.components || {}), schemas: document.components.schemas };
  if (spec.paths['/api/products/']) {
    spec.paths['/api/products'] = spec.paths['/api/products/'];
    delete spec.paths['/api/products/'];
  }
  for (const operation of Object.values(spec.paths['/api/products/{id}'] || {})) {
    for (const parameter of operation.parameters || []) {
      if (parameter.name === 'id' && parameter.in === 'path') {
        parameter.schema = { type: 'integer', minimum: 1 };
      }
    }
  }
  writeFileSync(outputPath, JSON.stringify(spec, null, 2) + '\n');
} finally {
  process.chdir(previousDirectory);
}
