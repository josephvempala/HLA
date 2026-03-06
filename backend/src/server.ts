import express from 'express';
import cors from 'cors';
import routes from './routes';
import { errorHandler } from './middlewares/errorHandler';
import { logger } from './utils/logger';

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/', routes);

// Global Error Handler
app.use(errorHandler);

const port = process.env.PORT || 3001;

if (require.main === module) {
  app.listen(port, () => {
    logger.info(`Server listening on port ${port}`);
  });
}

export default app;
