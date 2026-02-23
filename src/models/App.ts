import mongoose, { Schema, Document } from 'mongoose';

export interface IVersionEntry {
  version: string;
  date: string;
  author: string;
  changes: string;
}

export interface IApp extends Document {
  title: string;
  description?: string;
  url: string;
  icon?: string;
  iconBg?: string;
  iconColor?: string;
  accentColor?: string;
  status: 'online' | 'offline' | 'maintenance';
  allowedRoles: ('SYSTEM-ADMIN' | 'MANAGER' | 'STAFF')[];
  branches?: string[];
  version?: string;
  isInternal: boolean;
  type: 'internal' | 'external';
  versionHistory?: IVersionEntry[];
  visibility?: string;
}

const VersionEntrySchema = new Schema({
  version: { type: String, required: true },
  date: { type: String, required: true },
  author: { type: String, required: true },
  changes: { type: String, required: true },
});

const AppSchema: Schema = new Schema({
  title: { type: String, required: true },
  description: { type: String },
  url: { type: String, required: true },
  icon: { type: String },
  iconBg: { type: String },
  iconColor: { type: String },
  accentColor: { type: String },
  status: { type: String, enum: ['online', 'offline', 'maintenance'], default: 'online' },
  allowedRoles: [{ type: String, enum: ['SYSTEM-ADMIN', 'MANAGER', 'STAFF'] }],
  branches: [{ type: String }],
  version: { type: String },
  isInternal: { type: Boolean, default: true },
  type: { type: String, enum: ['internal', 'external'], default: 'internal' },
  versionHistory: [VersionEntrySchema],
  visibility: { type: String },
}, { timestamps: true });

export default mongoose.model<IApp>('App', AppSchema);
