import express from 'express';
import swaggerUi from 'swagger-ui-express';
import routes from './routes/index.js';
import errorHandler from './middleware/error-handler.js';
import config from './config/environment.js';
import swaggerSpec from './docs/swagger.js';

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'API online 🚀' });
});

if (config.env !== 'production') {
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}

app.use('/api', routes);

app.use(errorHandler);

export default app;
