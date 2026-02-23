import { Request, Response } from 'express';
import AuditLog from '../models/AuditLog';

// Get audit logs (paginated, filterable)
export const getAuditLogs = async (req: Request, res: Response) => {
  try {
    const {
      entity,
      action,
      actor,
      limit = '20',
      page = '1',
    } = req.query;

    const filter: Record<string, any> = {};

    if (entity) filter.entity = entity;
    if (action) filter.action = { $regex: action, $options: 'i' };
    if (actor) filter.actor = { $regex: actor, $options: 'i' };

    const pageNum = Math.max(1, parseInt(page as string, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10)));
    const skip = (pageNum - 1) * limitNum;

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      AuditLog.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: logs,
      count: logs.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Error fetching audit logs',
      error: (err as Error).message,
    });
  }
};

// Get latest N audit logs (for dashboard snackbar)
export const getLatestAuditLogs = async (req: Request, res: Response) => {
  try {
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 5));
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(limit);
    res.json({ success: true, data: logs, count: logs.length });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Error fetching latest audit logs',
      error: (err as Error).message,
    });
  }
};
