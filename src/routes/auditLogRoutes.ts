import { Router, IRouter } from 'express';
import { getAuditLogs, getLatestAuditLogs } from '../controllers/auditLogController';

const router: IRouter = Router();

router.get('/', getAuditLogs);
router.get('/latest', getLatestAuditLogs);

export default router;
