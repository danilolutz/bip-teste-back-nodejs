import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import swaggerJsdoc from 'swagger-jsdoc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pkgPath = path.resolve(__dirname, '../../package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));

const rootDir = path.resolve(__dirname, '..', '..');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Financial Accounts API',
      version: pkg.version,
      description: 'API RESTful para cadastro de clientes, contas e transações financeiras.',
    },
    servers: [{ url: 'http://localhost:3000' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: [path.join(rootDir, 'src/**/*.js').replace(/\\/g, '/')],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
