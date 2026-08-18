import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged
} from 'firebase/auth';
import { auth, googleProvider, migrateLocalDataToCloud, saveUserProfileToCloud } from '../lib/firebase';
import { UserProfile, WeightUnit } from '../types';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile;
  isLoading: boolean;
  isGuest: boolean;
  signInWithGoogle: () => Promise<void>;
  signInEmail: (email: string, pass: string) => Promise<void>;
  signUpEmail: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUnit: (unit: WeightUnit) => void;
  updateRestTime: (seconds: number) => void;
}

const defaultProfile: UserProfile = {
  uid: 'guest_' + Math.random().toString(36).substring(2, 9),
  email: null,
  displayName: 'Gym Warrior (Guest)',
  photoURL: null,
  isAnonymous: true,
  preferredUnit: 'kg',
  preferredLanguage: 'ar',
  defaultRestTime: 90,
  joinedAt: new Date().toISOString()
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('reptrack_profile');
      return saved ? JSON.parse(saved) : defaultProfile;
    } catch {
      return defaultProfile;
    }
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const profile: UserProfile = {
          uid: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Athlete',
          photoURL: currentUser.photoURL,
          isAnonymous: false,
          preferredUnit: userProfile.preferredUnit || 'kg',
          preferredLanguage: userProfile.preferredLanguage || 'ar',
          defaultRestTime: userProfile.defaultRestTime || 90,
          joinedAt: currentUser.metadata.creationTime || new Date().toISOString()
        };
        setUserProfile(profile);
        localStorage.setItem('reptrack_profile', JSON.stringify(profile));
        
        // Migrate any offline/guest workouts to cloud seamlessly
        try {
          await migrateLocalDataToCloud(currentUser.uid);
          await saveUserProfileToCloud(profile, currentUser.uid);
        } catch (e) {
          console.warn('Migration error:', e);
        }
      } else {
        setUser(null);
        // keep local guest profile or reset
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    setIsLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      console.error('Google Sign In Error:', err);
      setIsLoading(false);
      throw err;
    }
  };

  const signInEmail = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (err: unknown) {
      setIsLoading(false);
      throw err;
    }
  };

  const signUpEmail = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      await createUserWithEmailAndPassword(auth, email, pass);
    } catch (err: unknown) {
      setIsLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    await fbSignOut(auth);
    setUser(null);
    const guestProf = { ...defaultProfile, uid: 'guest_' + Math.random().toString(36).substring(2, 9) };
    setUserProfile(guestProf);
    localStorage.setItem('reptrack_profile', JSON.stringify(guestProf));
  };

  const updateUnit = (unit: WeightUnit) => {
    const updated = { ...userProfile, preferredUnit: unit };
    setUserProfile(updated);
    localStorage.setItem('reptrack_profile', JSON.stringify(updated));
    if (user) {
      saveUserProfileToCloud({ preferredUnit: unit }, user.uid);
    }
  };

  const updateRestTime = (seconds: number) => {
    const updated = { ...userProfile, defaultRestTime: seconds };
    setUserProfile(updated);
    localStorage.setItem('reptrack_profile', JSON.stringify(updated));
    if (user) {
      saveUserProfileToCloud({ defaultRestTime: seconds }, user.uid);
    }
  };

  const isGuest = !user;

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        isLoading,
        isGuest,
        signInWithGoogle,
        signInEmail,
        signUpEmail,
        logout,
        updateUnit,
        updateRestTime
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
