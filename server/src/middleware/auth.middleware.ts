import { Request, Response, NextFunction } from 'express';
import { firebaseAuth } from '../services/firebase.service';
import { User } from '../models/User';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
    firebaseUid: string;
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    if (process.env.NODE_ENV === 'development') {
      console.log('Development mode: Providing mock user');
      // Find any existing user to act as mock
      const mockUser = await User.findOne();
      if (mockUser) {
        req.user = {
          id: mockUser._id.toString(),
          role: mockUser.role,
          firebaseUid: mockUser.firebaseUid,
        };
        return next();
      }
    }
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.split('Bearer ')[1];

  try {
    if (!firebaseAuth) {
      console.error('Authentication error: Firebase Admin is not initialized.');
      return res.status(500).json({ error: 'Server authentication is not configured yet.' });
    }
    const decodedToken = await firebaseAuth.verifyIdToken(token);
    
    // Find user in our database by firebaseUid
    const user = await User.findOne({ firebaseUid: decodedToken.uid });
    
    if (!user) {
      // If user exists in Firebase but not in our DB, they might be in the middle of registration
      // or we might need to create a profile for them.
      // For now, we'll just attach the firebase info and let the controller handle it if needed.
      req.user = {
        id: '', // Not in DB yet
        role: 'student', // Default role
        firebaseUid: decodedToken.uid,
      };
    } else {
      req.user = {
        id: user._id.toString(),
        role: user.role,
        firebaseUid: decodedToken.uid,
      };
    }
    
    next();
  } catch (error) {
    console.error('Firebase token verification failed:', error);
    if (process.env.NODE_ENV === 'development') {
      console.log('Development mode: Falling back to mock user after token failure');
      const mockUser = await User.findOne();
      if (mockUser) {
        req.user = {
          id: mockUser._id.toString(),
          role: mockUser.role,
          firebaseUid: mockUser.firebaseUid,
        };
        return next();
      }
    }
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

export const authorize = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
};
