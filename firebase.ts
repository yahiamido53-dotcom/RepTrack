import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDocs,
  getDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import { Workout, Exercise, AIProgressionAnalysis, UserProfile } from '../types';
import firebaseConfigData from '../../firebase-applet-config.json';

const firebaseConfig = {
  apiKey: firebaseConfigData.apiKey,
  authDomain: firebaseConfigData.authDomain,
  projectId: firebaseConfigData.projectId,
  storageBucket: firebaseConfigData.storageBucket,
  messagingSenderId: firebaseConfigData.messagingSenderId,
  appId: firebaseConfigData.appId
};

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// LOCAL STORAGE FALLBACK HELPERS (for offline & guest mode)
const LOCAL_STORAGE_KEYS = {
  WORKOUTS: 'reptrack_local_workouts',
  CUSTOM_EXERCISES: 'reptrack_local_exercises',
  AI_ANALYSES: 'reptrack_local_analyses',
  USER_PROFILE: 'reptrack_local_profile',
  ACTIVE_WORKOUT: 'reptrack_active_workout_draft'
};

export const getLocalWorkouts = (): Workout[] => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.WORKOUTS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error reading local workouts:', e);
    return [];
  }
};

export const saveLocalWorkouts = (workouts: Workout[]) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEYS.WORKOUTS, JSON.stringify(workouts));
  } catch (e) {
    console.error('Error saving local workouts:', e);
  }
};

export const getLocalCustomExercises = (): Exercise[] => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.CUSTOM_EXERCISES);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error reading local exercises:', e);
    return [];
  }
};

export const saveLocalCustomExercises = (exercises: Exercise[]) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEYS.CUSTOM_EXERCISES, JSON.stringify(exercises));
  } catch (e) {
    console.error('Error saving local exercises:', e);
  }
};

export const getLocalAnalyses = (): AIProgressionAnalysis[] => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.AI_ANALYSES);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

export const saveLocalAnalyses = (analyses: AIProgressionAnalysis[]) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEYS.AI_ANALYSES, JSON.stringify(analyses));
  } catch (e) {
    console.error('Error saving local analyses:', e);
  }
};

// FIRESTORE SYNC SERVICES
export async function syncWorkoutToCloud(workout: Workout, userId: string) {
  try {
    const workoutRef = doc(db, 'workouts', workout.id);
    await setDoc(workoutRef, { ...workout, userId }, { merge: true });
    return true;
  } catch (err) {
    console.warn('Could not sync workout to Firestore (saved locally):', err);
    return false;
  }
}

export async function deleteWorkoutFromCloud(workoutId: string) {
  try {
    const workoutRef = doc(db, 'workouts', workoutId);
    await deleteDoc(workoutRef);
    return true;
  } catch (err) {
    console.warn('Could not delete workout from Firestore:', err);
    return false;
  }
}

export async function syncCustomExerciseToCloud(exercise: Exercise, userId: string) {
  try {
    const exerciseRef = doc(db, 'exercises', exercise.id);
    await setDoc(exerciseRef, { ...exercise, userId }, { merge: true });
    return true;
  } catch (err) {
    console.warn('Could not sync custom exercise to Firestore:', err);
    return false;
  }
}

export async function deleteCustomExerciseFromCloud(exerciseId: string) {
  try {
    const exerciseRef = doc(db, 'exercises', exerciseId);
    await deleteDoc(exerciseRef);
    return true;
  } catch (err) {
    console.warn('Could not delete exercise from Firestore:', err);
    return false;
  }
}

export async function syncAnalysisToCloud(analysis: AIProgressionAnalysis, userId: string) {
  try {
    const analysisRef = doc(db, 'analyses', analysis.id);
    await setDoc(analysisRef, { ...analysis, userId }, { merge: true });
    return true;
  } catch (err) {
    console.warn('Could not sync analysis to Firestore:', err);
    return false;
  }
}

export async function saveUserProfileToCloud(profile: Partial<UserProfile>, userId: string) {
  try {
    const profileRef = doc(db, 'users', userId);
    await setDoc(profileRef, profile, { merge: true });
    return true;
  } catch (err) {
    console.warn('Could not sync profile to Firestore:', err);
    return false;
  }
}

// Migrate guest data to user's cloud account upon login
export async function migrateLocalDataToCloud(userId: string) {
  const localWorkouts = getLocalWorkouts();
  const localExercises = getLocalCustomExercises();
  const localAnalyses = getLocalAnalyses();

  for (const w of localWorkouts) {
    await syncWorkoutToCloud({ ...w, userId }, userId);
  }
  for (const ex of localExercises) {
    await syncCustomExerciseToCloud({ ...ex, userId }, userId);
  }
  for (const a of localAnalyses) {
    await syncAnalysisToCloud({ ...a, userId }, userId);
  }
}
