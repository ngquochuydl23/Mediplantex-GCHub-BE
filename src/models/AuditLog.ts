import mongoose, { Schema, Document } from 'mongoose';

export interface IAuditLog extends Document {
  action: string;
  entity: 'App' | 'Category' | 'System';
  entityId?: string;
  entityName?: string;
  actor: string;
  details?: string;
  metadata?: Record<string, any>;
  ip?: string;
  createdAt: Date;
}

const AuditLogSchema: Schema = new Schema({
  action: { type: String, required: true },
  entity: { type: String, enum: ['App', 'Category', 'System'], required: true },
  entityId: { type: String },
  entityName: { type: String },
  actor: { type: String, default: 'system' },
  details: { type: String },
  metadata: { type: Schema.Types.Mixed },
  ip: { type: String },
}, { timestamps: true });

// Index for fast queries sorted by time
AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ entity: 1, createdAt: -1 });

export default mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
