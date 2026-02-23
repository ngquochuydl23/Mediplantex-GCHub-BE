import AuditLog from '../models/AuditLog';

interface LogParams {
  action: string;
  entity: 'App' | 'Category' | 'System';
  entityId?: string;
  entityName?: string;
  actor?: string;
  details?: string;
  metadata?: Record<string, any>;
  ip?: string;
}

/**
 * Write an audit log entry. Fire-and-forget – errors are logged to console
 * but never bubble up to the caller so they don't break business logic.
 */
export async function writeAuditLog(params: LogParams): Promise<void> {
  try {
    await AuditLog.create({
      action: params.action,
      entity: params.entity,
      entityId: params.entityId,
      entityName: params.entityName,
      actor: params.actor || 'system',
      details: params.details,
      metadata: params.metadata,
      ip: params.ip,
    });
  } catch (err) {
    console.error('[AuditLog] Failed to write log:', err);
  }
}
