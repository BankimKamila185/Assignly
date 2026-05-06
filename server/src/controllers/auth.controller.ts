import { Response } from 'express';
import { User } from '../models/User';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth.middleware';

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  role: z.enum(['teacher', 'student']),
  firebaseUid: z.string(),
}).refine((data) => {
  if (data.role === 'teacher') {
    return data.email.endsWith('@itm.edu');
  }
  if (data.role === 'student') {
    // Student must end with @isu.ac.in
    return data.email.endsWith('@isu.ac.in');
  }
  return true;
}, {
  message: "Invalid email domain for selected role",
  path: ["email"]
});

export const register = async (req: AuthRequest, res: Response) => {
  try {
    const validatedData = registerSchema.parse(req.body);
    
    // Check if user already exists in our MongoDB
    let user = await User.findOne({ firebaseUid: validatedData.firebaseUid });
    
    if (user) {
      return res.status(200).json(user); // Already exists, just return it
    }

    user = await User.create(validatedData);

    res.status(201).json(user);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const me = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.firebaseUid) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const user = await User.findOne({ firebaseUid: req.user.firebaseUid });
    
    if (!user) {
      return res.status(404).json({ error: 'User profile not found in database' });
    }
    
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
