import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  boardId: { type: mongoose.Schema.Types.ObjectId, ref: 'Board', required: true },
  columnId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String },
  dueDate: { type: String },
  tag: { type: String },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  position: { type: Number, required: true },
  version: { type: Number, default: 1 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

export const Task = mongoose.model('Task', taskSchema);
