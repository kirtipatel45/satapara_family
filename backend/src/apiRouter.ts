import { Router } from 'express';
import { isMemoryMode } from './config/db';
import { isCloudinaryConfigured } from './services/push.service';
import authRoutes from './routes/auth.routes';
import directoryRoutes from './routes/directory.routes';
import communityRoutes from './routes/community.routes';
import adminRoutes from './routes/admin.routes';

const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({
    success: true,
    service: 'SATAPARA PARIVAR API',
    version: '1.0.0',
    database: isMemoryMode() ? 'in-memory-seed' : 'mongodb-atlas',
    cloudinaryConfigured: isCloudinaryConfigured(),
    timestamp: new Date().toISOString(),
  });
});

apiRouter.use('/auth', authRoutes);
apiRouter.use('/', directoryRoutes);
apiRouter.use('/', communityRoutes);
apiRouter.use('/admin', adminRoutes);

export default apiRouter;
