import mongoose from 'mongoose';

const boardSchema = new mongoose.Schema({
  title: { type: String, required: true },
  columns: [{
    id: { type: String, required: true },
    title: { type: String, required: true },
    order: { type: Number, required: true }
  }],
  classroomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Classroom', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

export const Board = mongoose.model('Board', boardSchema);
