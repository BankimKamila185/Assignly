import { Response } from 'express';
import { Classroom } from '../models/Classroom';
import { AuthRequest } from '../middleware/auth.middleware';
import { z } from 'zod';
import crypto from 'crypto';

const classroomSchema = z.object({
  title: z.string().min(3),
  googleCourseId: z.string().optional(),
});

export const createClassroom = async (req: AuthRequest, res: Response) => {
  try {
    const { title, googleCourseId } = classroomSchema.parse(req.body);
    const joinCode = crypto.randomBytes(3).toString('hex').toUpperCase();

    const classroom = await Classroom.create({
      title,
      googleCourseId,
      teacherId: req.user?.id,
      joinCode,
      studentIds: [],
    });

    res.status(201).json(classroom);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getClassrooms = async (req: AuthRequest, res: Response) => {
  try {
    // Show classrooms where user is either the teacher OR a student
    const query = {
      $or: [
        { teacherId: req.user?.id },
        { studentIds: req.user?.id }
      ]
    };

    const classrooms = await Classroom.find(query).populate('teacherId', 'name email');
    res.json(classrooms);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const joinClassroom = async (req: AuthRequest, res: Response) => {
  try {
    const { joinCode } = req.body;
    const classroom = await Classroom.findOne({ joinCode });

    if (!classroom) {
      return res.status(404).json({ error: 'Classroom not found' });
    }

    if (classroom.studentIds.includes(req.user?.id as any)) {
      return res.status(400).json({ error: 'Already joined this classroom' });
    }

    classroom.studentIds.push(req.user?.id as any);
    await classroom.save();

    res.json(classroom);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getClassroomById = async (req: AuthRequest, res: Response) => {
  try {
    const classroom = await Classroom.findById(req.params.id)
      .populate('teacherId', 'name email')
      .populate('studentIds', 'name email');
    
    if (!classroom) return res.status(404).json({ error: 'Classroom not found' });
    
    res.json(classroom);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateClassroom = async (req: AuthRequest, res: Response) => {
  try {
    const { googleCourseId } = req.body;
    const classroom = await Classroom.findById(req.params.id);

    if (!classroom) {
      return res.status(404).json({ error: 'Classroom not found' });
    }

    // Only teacher can update the classroom
    if (classroom.teacherId.toString() !== req.user?.id) {
      return res.status(403).json({ error: 'Not authorized to update this classroom' });
    }

    classroom.googleCourseId = googleCourseId;
    await classroom.save();

    res.json(classroom);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const leaveClassroom = async (req: AuthRequest, res: Response) => {
  try {
    const classroom = await Classroom.findById(req.params.id);
    if (!classroom) return res.status(404).json({ error: 'Classroom not found' });

    const userId = req.user?.id;

    // Case 1: User is the teacher -> Delete the classroom entirely
    if (classroom.teacherId.toString() === userId) {
      await Classroom.findByIdAndDelete(req.params.id);
      return res.json({ message: 'Classroom deleted successfully' });
    }

    // Case 2: User is a student -> Remove from studentIds
    const studentIndex = classroom.studentIds.indexOf(userId as any);
    if (studentIndex === -1) {
      return res.status(400).json({ error: 'You are not a member of this classroom' });
    }

    classroom.studentIds.splice(studentIndex, 1);
    await classroom.save();

    res.json({ message: 'Left classroom successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
