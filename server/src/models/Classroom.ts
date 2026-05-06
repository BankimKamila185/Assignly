import mongoose from 'mongoose';

const classroomSchema = new mongoose.Schema({
  title: { type: String, required: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  joinCode: { type: String, required: true, unique: true },
  googleCourseId: { type: String }, // NEW: Core identifier for Google Classroom
}, { timestamps: true });

export const Classroom = mongoose.model('Classroom', classroomSchema);
