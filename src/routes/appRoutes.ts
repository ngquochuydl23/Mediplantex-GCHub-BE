import { Router, IRouter } from 'express';
import {
  getApps,
  getAppById,
  createApp,
  updateApp,
  deleteApp,
  updateAppStatus,
} from '../controllers/appController';

const router: IRouter = Router();

router.get('/', getApps);
router.get('/:id', getAppById);
router.post('/', createApp);
router.put('/:id', updateApp);
router.patch('/:id/status', updateAppStatus);
router.delete('/:id', deleteApp);

export default router;
