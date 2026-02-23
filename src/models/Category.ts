import mongoose, { Schema, Document } from 'mongoose';

export interface ICategory extends Document {
  label: string;
  labelBg?: string;
  labelColor?: string;
  items: mongoose.Types.ObjectId[];
}

const CategorySchema: Schema = new Schema({
  label: { type: String, required: true },
  labelBg: { type: String },
  labelColor: { type: String },
  items: [{ type: Schema.Types.ObjectId, ref: 'App' }],
}, { timestamps: true });

export default mongoose.model<ICategory>('Category', CategorySchema);
