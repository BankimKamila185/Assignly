import { create } from 'zustand';
import { User } from '@shared/types';
import api from '../services/api';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { auth } from '../services/firebase';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  _syncingManually: boolean;
  setUser: (user: User | null) => void;
  checkAuth: () => void;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (role?: 'teacher' | 'student') => Promise<void>;
  register: (email: string, password: string, name: string, role: 'teacher' | 'student') => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  _syncingManually: false,
  setUser: (user) => set({ user }),
  
  checkAuth: () => {
    onAuthStateChanged(auth, async (firebaseUser) => {
      // Skip the listener-driven sync if login/register is handling it
      if (get()._syncingManually) return;

      if (firebaseUser) {
        // If we already have the user in store, just stop the loading spinner
        if (get().user) {
          set({ isLoading: false });
          return;
        }
        try {
          const response = await api.get('/auth/me');
          const userData = { ...response.data, id: response.data._id };
          set({ user: userData, isLoading: false });
        } catch (error: any) {
          console.error('Failed to sync user with backend:', error?.response?.data || error.message);
          set({ isLoading: false });
        }
      } else {
        set({ user: null, isLoading: false });
      }
    });
  },

  login: async (email, password) => {
    set({ isLoading: true, _syncingManually: true });
    try {
      await signInWithEmailAndPassword(auth, email, password);
      const response = await api.get('/auth/me');
      const userData = { ...response.data, id: response.data._id };
      set({ user: userData, isLoading: false, _syncingManually: false });
    } catch (error: any) {
      set({ isLoading: false, _syncingManually: false });
      // Translate Firebase error codes to friendly messages
      const code = error?.code || '';
      if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        throw new Error('Invalid email or password. Please try again.');
      }
      throw error;
    }
  },

  loginWithGoogle: async (role = 'student') => {
    set({ isLoading: true, _syncingManually: true });
    try {
      const provider = new GoogleAuthProvider();
      // Add scopes for Google Classroom and Gmail integration
      provider.addScope('https://www.googleapis.com/auth/classroom.courses.readonly');
      provider.addScope('https://www.googleapis.com/auth/classroom.coursework.me.readonly');
      provider.addScope('https://www.googleapis.com/auth/gmail.readonly');
      
      const userCredential = await signInWithPopup(auth, provider);
      const firebaseUser = userCredential.user;
      
      // Store the OAuth access token for API calls
      const credential = GoogleAuthProvider.credentialFromResult(userCredential);
      if (credential?.accessToken) {
        localStorage.setItem('google_access_token', credential.accessToken);
      }

      try {
        const response = await api.get('/auth/me');
        const userData = { ...response.data, id: response.data._id };
        set({ user: userData, isLoading: false, _syncingManually: false });
      } catch (error: any) {
        if (error.response?.status === 404 || error.response?.status === 401) {
          const response = await api.post('/auth/register', {
            name: firebaseUser.displayName || 'Google User',
            email: firebaseUser.email,
            role,
            firebaseUid: firebaseUser.uid
          });
          const userData = { ...response.data, id: response.data._id };
          set({ user: userData, isLoading: false, _syncingManually: false });
        } else {
          throw error;
        }
      }
    } catch (error) {
      set({ isLoading: false, _syncingManually: false });
      throw error;
    }
  },

  register: async (email, password, name, role) => {
    set({ isLoading: true, _syncingManually: true });
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      const response = await api.post('/auth/register', {
        name,
        email,
        role,
        firebaseUid: userCredential.user.uid
      });
      
      const userData = { ...response.data, id: response.data._id };
      set({ user: userData, isLoading: false, _syncingManually: false });
    } catch (error: any) {
      set({ isLoading: false, _syncingManually: false });
      const code = error?.code || '';
      if (code === 'auth/email-already-in-use') {
        throw new Error('An account with this email already exists. Please sign in instead.');
      }
      if (code === 'auth/weak-password') {
        throw new Error('Password must be at least 6 characters.');
      }
      throw error;
    }
  },

  logout: async () => {
    await signOut(auth);
    set({ user: null, isLoading: false, _syncingManually: false });
  },
}));
