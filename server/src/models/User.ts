import mongoose from 'mongoose';
import { Role } from '@shared/types';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  firebaseUid: { type: String, required: true, unique: true },
  role: { type: String, enum: ['teacher', 'student'], default: 'student' },
  avatar: { type: String },
  joinedClassrooms: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Classroom' }],
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
