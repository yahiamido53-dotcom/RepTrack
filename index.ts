export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'legs'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'core'
  | 'traps_cardio';

export type EquipmentType =
  | 'barbell'
  | 'dumbbell'
  | 'cable'
  | 'machine'
  | 'bodyweight'
  | 'smith_machine'
  | 'other';

export type WeightUnit = 'kg' | 'lbs';

export interface PersonalRecord {
  maxWeight: number; // in kg
  repsAtMaxWeight: number;
  estimated1RM: number; // in kg
  date: string; // ISO date
}

export interface Exercise {
  id: string;
  userId?: string; // empty if default, or user uid if custom
  nameEn: string;
  nameAr: string;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  notes?: string;
  isCustom?: boolean;
  isFavorite?: boolean;
  lastUsedWeight?: number;
  lastUsedReps?: number;
  lastUsedDate?: string;
  personalRecord?: PersonalRecord;
  createdAt?: string;
}

export interface WorkoutSet {
  id: string;
  setNumber: number;
  weight: number; // user entered (kg or lbs)
  reps: number;
  rpe?: number; // 1-10 rate of perceived exertion
  isCompleted: boolean;
  isWarmup?: boolean;
  isDropSet?: boolean;
  previousWeight?: number;
  previousReps?: number;
  isPR?: boolean;
}

export interface WorkoutExercise {
  exerciseId: string;
  exerciseNameEn: string;
  exerciseNameAr: string;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  sets: WorkoutSet[];
  notes?: string;
  restTimeSeconds?: number;
}

export interface Workout {
  id: string;
  userId: string;
  title: string;
  date: string; // ISO string
  durationSeconds: number;
  exercises: WorkoutExercise[];
  totalVolume: number; // in kg
  totalSets: number;
  totalReps: number;
  notes?: string;
  musclesTrained: MuscleGroup[];
  prBrokenCount: number;
  unit: WeightUnit;
  createdAt: string;
}

export interface ExerciseProgressionStat {
  exerciseName: string;
  muscleGroup: MuscleGroup;
  currentMaxWeight: number;
  previousMaxWeight: number;
  weightGainPercentage: number;
  trend: 'increasing' | 'stalled' | 'decreasing' | 'new';
  recommendedTargetWeight: number;
  recommendedReps: number;
  coachAdviceAr: string;
  coachAdviceEn: string;
}

export interface AIProgressionAnalysis {
  id: string;
  userId: string;
  date: string;
  overloadStatus: 'optimal' | 'moderate' | 'plateau' | 'fatigue_warning';
  overloadScore: number; // 0 to 100
  totalWorkoutsAnalyzed: number;
  totalVolumeMonth: number;
  keyStrengths: {
    ar: string;
    en: string;
  }[];
  plateauWarnings: {
    exerciseName: string;
    ar: string;
    en: string;
    actionTipAr: string;
    actionTipEn: string;
  }[];
  progressiveTargets: ExerciseProgressionStat[];
  coachSummaryAr: string;
  coachSummaryEn: string;
  recoveryAdviceAr: string;
  recoveryAdviceEn: string;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isAnonymous: boolean;
  preferredUnit: WeightUnit;
  preferredLanguage: 'ar' | 'en';
  defaultRestTime: number; // in seconds, default 90
  joinedAt: string;
}
