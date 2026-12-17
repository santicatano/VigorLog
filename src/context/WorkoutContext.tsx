import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_EXERCISES } from '../data/defaultExercises';
import { generateInitialSampleWorkouts } from '../data/sampleWorkouts';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  CreatineLog,
  Exercise,
  PersonalRecord,
  RoutineTemplate,
  UserSettings,
  WorkoutExercise,
  WorkoutSession,
  WorkoutSet,
} from '../types/workout';
import { sounds } from '../utils/audio';
import {
  buildCreatineLogPayload,
  buildCustomExercisePayload,
  buildUserProfilePayload,
  buildWorkoutPayload,
  formatCurrentTimeHHMM,
  getLocalDateString,
  sanitizeId,
} from '../utils/firestoreSanitize';
import { calculatePersonalRecords, checkIsSetPR } from '../utils/workoutCalculations';
import { useAuth } from './AuthContext';

interface RestTimerState {
  isActive: boolean;
  isPaused: boolean;
  remainingSeconds: number;
  totalSeconds: number;
  exerciseName: string;
  setNumber: number;
}

export type CloudSyncStatus = 'local' | 'syncing' | 'synced' | 'error';

interface WorkoutContextType {
  workouts: WorkoutSession[];
  exercises: Exercise[];
  settings: UserSettings;
  personalRecords: Record<string, PersonalRecord>;
  activeWorkout: WorkoutSession | null;
  restTimer: RestTimerState;
  syncStatus: CloudSyncStatus;
  syncError: string | null;
  clearSyncError: () => void;
  localPendingMigrationCount: number;
  migrateLocalWorkoutsToCloud: () => Promise<number>;

  // Workout actions
  startNewWorkout: (title?: string, routineTag?: string) => void;
  startFromTemplate: (template: RoutineTemplate) => void;
  startFromPreviousSession: (session: WorkoutSession) => void;
  updateActiveWorkout: (updated: WorkoutSession) => void;
  finishActiveWorkout: () => WorkoutSession | null;
  discardActiveWorkout: () => void;
  savePastWorkout: (session: WorkoutSession) => void;
  deleteWorkout: (id: string) => void;

  // Active workout set manipulation
  addExerciseToActive: (exercise: Exercise) => void;
  removeExerciseFromActive: (exerciseId: string) => void;
  addSetToExercise: (exerciseId: string) => void;
  removeSetFromExercise: (exerciseId: string, setId: string) => void;
  updateSet: (exerciseId: string, setId: string, updates: Partial<WorkoutSet>) => void;
  completeSet: (exerciseId: string, setId: string) => void;

  // Exercise library
  addCustomExercise: (newEx: Omit<Exercise, 'id'>) => Exercise;

  // Creatine tracking
  creatineLogs: CreatineLog[];
  logCreatine: (date?: string, grams?: number, notes?: string) => void;
  removeCreatineLog: (date: string) => void;

  // Rest timer
  startRestTimer: (seconds: number, exerciseName?: string, setNumber?: number) => void;
  pauseRestTimer: () => void;
  resumeRestTimer: () => void;
  adjustRestTimer: (delta: number) => void;
  cancelRestTimer: () => void;

  // Settings & Storage
  setWeightUnit: (unit: 'kg' | 'lb') => void;
  setSoundEnabled: (enabled: boolean) => void;
  setDefaultRestSeconds: (seconds: number) => void;
  setDailyCreatineGrams: (grams: number) => void;
  resetToSampleData: () => Promise<void>;
  clearAllData: () => Promise<void>;
  importBackup: (data: {
    workouts: WorkoutSession[];
    exercises?: Exercise[];
    creatineLogs?: CreatineLog[];
    settings?: UserSettings;
  }) => Promise<void>;
}

const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);

const WORKOUTS_KEY = 'vigorlog_workouts_v1';
const EXERCISES_KEY = 'vigorlog_exercises_v1';
const CREATINE_KEY = 'vigorlog_creatine_v1';
const SETTINGS_KEY = 'vigorlog_settings_v1';
const ACTIVE_WORKOUT_KEY = 'vigorlog_active_workout_v1';

function readLocalWorkouts(): WorkoutSession[] {
  try {
    const saved = localStorage.getItem(WORKOUTS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fallback
  }
  return generateInitialSampleWorkouts();
}

function readLocalCustomWorkoutsOnly(): WorkoutSession[] {
  try {
    const saved = localStorage.getItem(WORKOUTS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.filter((w: WorkoutSession) => !String(w.id || '').startsWith('sample-'));
      }
    }
  } catch {
    // fallback
  }
  return [];
}

function readLocalExercises(): Exercise[] {
  try {
    const saved = localStorage.getItem(EXERCISES_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback
  }
  return DEFAULT_EXERCISES;
}

function readLocalCreatineLogs(): CreatineLog[] {
  try {
    const saved = localStorage.getItem(CREATINE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fallback
  }
  return [];
}

function readLocalSettings(): UserSettings {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        weightUnit: parsed.weightUnit === 'lb' ? 'lb' : 'kg',
        defaultRestSeconds:
          typeof parsed.defaultRestSeconds === 'number' ? parsed.defaultRestSeconds : 90,
        soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
        dailyCreatineGrams:
          typeof parsed.dailyCreatineGrams === 'number' ? parsed.dailyCreatineGrams : 5,
      };
    }
  } catch {
    // fallback
  }
  return { weightUnit: 'kg', defaultRestSeconds: 90, soundEnabled: true, dailyCreatineGrams: 5 };
}

function sortCreatineDesc(list: CreatineLog[]): CreatineLog[] {
  return [...list].sort((a, b) => b.date.localeCompare(a.date));
}

function sortWorkoutsDesc(list: WorkoutSession[]): WorkoutSession[] {
  return [...list].sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    if (dateDiff !== 0) return dateDiff;
    return (b.startTime || '').localeCompare(a.startTime || '');
  });
}

export const WorkoutProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authReady } = useAuth();
  const uid = user?.uid ?? null;

  const [settings, setSettings] = useState<UserSettings>(readLocalSettings);
  const [exercises, setExercises] = useState<Exercise[]>(readLocalExercises);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>(readLocalWorkouts);
  const [creatineLogs, setCreatineLogs] = useState<CreatineLog[]>(readLocalCreatineLogs);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [profileReadyUid, setProfileReadyUid] = useState<string | null>(null);
  const [localPendingMigrationCount, setLocalPendingMigrationCount] = useState<number>(0);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_WORKOUT_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return null;
  });

  const [restTimer, setRestTimer] = useState<RestTimerState>({
    isActive: false,
    isPaused: false,
    remainingSeconds: 0,
    totalSeconds: 0,
    exerciseName: '',
    setNumber: 0,
  });

  const personalRecords = useMemo(() => calculatePersonalRecords(workouts), [workouts]);

  const reportCloudError = useCallback(
    (error: unknown, op: OperationType, path: string) => {
      setSyncStatus('error');
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes('Quota exceeded')) {
        setSyncError(
          'Se alcanzó la cuota diaria gratuita de Firestore. Tus cambios volverán a sincronizarse mañana.'
        );
      } else {
        setSyncError('No se pudo sincronizar con la nube. Revisa tu conexión e intenta de nuevo.');
      }
      try {
        handleFirestoreError(error, op, path);
      } catch {
        // Logged structured FirestoreErrorInfo via handleFirestoreError
      }
    },
    []
  );

  // Persist active draft locally (never writes to Firestore on keystrokes)
  useEffect(() => {
    try {
      if (activeWorkout) {
        localStorage.setItem(ACTIVE_WORKOUT_KEY, JSON.stringify(activeWorkout));
      } else {
        localStorage.removeItem(ACTIVE_WORKOUT_KEY);
      }
    } catch {
      // Storage error
    }
  }, [activeWorkout]);

  // Persist to localStorage only when in local mode (signed out)
  useEffect(() => {
    if (!authReady || uid) return;
    try {
      localStorage.setItem(WORKOUTS_KEY, JSON.stringify(workouts));
    } catch {
      // Storage error
    }
  }, [workouts, authReady, uid]);

  useEffect(() => {
    if (!authReady || uid) return;
    try {
      localStorage.setItem(EXERCISES_KEY, JSON.stringify(exercises));
    } catch {
      // Storage error
    }
  }, [exercises, authReady, uid]);

  useEffect(() => {
    if (!authReady || uid) return;
    try {
      localStorage.setItem(CREATINE_KEY, JSON.stringify(creatineLogs));
    } catch {
      // Storage error
    }
  }, [creatineLogs, authReady, uid]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Storage error
    }
  }, [settings]);

  // Ensure user parent document exists and load settings when authenticated
  useEffect(() => {
    if (!authReady) return;

    if (!uid) {
      setProfileReadyUid(null);
      setSyncStatus('local');
      setSyncError(null);
      setLocalPendingMigrationCount(0);
      setWorkouts(readLocalWorkouts());
      setExercises(readLocalExercises());
      setCreatineLogs(readLocalCreatineLogs());
      setSettings(readLocalSettings());
      return;
    }

    let cancelled = false;
    setSyncStatus('syncing');
    setSyncError(null);

    const ensureProfile = async () => {
      const profilePath = `users/${uid}`;
      const profileRef = doc(db, 'users', uid);
      try {
        const snap = await getDoc(profileRef);
        if (cancelled) return;

        if (snap.exists()) {
          const data = snap.data();
          setSettings({
            weightUnit: data.weightUnit === 'lb' ? 'lb' : 'kg',
            defaultRestSeconds:
              typeof data.defaultRestSeconds === 'number' ? data.defaultRestSeconds : 90,
            soundEnabled: typeof data.soundEnabled === 'boolean' ? data.soundEnabled : true,
            dailyCreatineGrams:
              typeof data.dailyCreatineGrams === 'number' ? data.dailyCreatineGrams : 5,
          });
        } else {
          const payload = buildUserProfilePayload(uid, settingsRef.current, serverTimestamp(), true);
          await setDoc(profileRef, payload);
        }

        if (!cancelled) {
          setProfileReadyUid(uid);
        }
      } catch (error) {
        if (!cancelled) {
          reportCloudError(error, OperationType.GET, profilePath);
        }
      }
    };

    ensureProfile();

    return () => {
      cancelled = true;
    };
  }, [authReady, uid, reportCloudError]);

  // Attach bounded real-time Firestore listeners once auth & parent profile are ready
  useEffect(() => {
    if (!authReady || !uid || profileReadyUid !== uid) return;

    const workoutsPath = `users/${uid}/workouts`;
    const exercisesPath = `users/${uid}/exercises`;

    const workoutsQuery = query(
      collection(db, 'users', uid, 'workouts'),
      where('userId', '==', uid),
      limit(200)
    );

    const unsubWorkouts = onSnapshot(
      workoutsQuery,
      (snapshot) => {
        const cloudWorkouts: WorkoutSession[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            date: String(data.date || ''),
            startTime: String(data.startTime || '00:00'),
            endTime: data.endTime ? String(data.endTime) : undefined,
            durationMinutes:
              typeof data.durationMinutes === 'number' ? data.durationMinutes : undefined,
            title: String(data.title || 'Entrenamiento'),
            routineTag: data.routineTag ? String(data.routineTag) : undefined,
            notes: data.notes ? String(data.notes) : undefined,
            exercises: Array.isArray(data.exercises) ? (data.exercises as WorkoutExercise[]) : [],
          };
        });

        const sorted = sortWorkoutsDesc(cloudWorkouts);
        setWorkouts(sorted);
        setSyncStatus('synced');

        // Check if there are local real (non-sample) workouts not yet in cloud
        const cloudIds = new Set(sorted.map((w) => w.id));
        const localOnly = readLocalCustomWorkoutsOnly().filter((w) => !cloudIds.has(w.id));
        setLocalPendingMigrationCount(localOnly.length);
      },
      (error) => {
        reportCloudError(error, OperationType.LIST, workoutsPath);
      }
    );

    const exercisesQuery = query(
      collection(db, 'users', uid, 'exercises'),
      where('userId', '==', uid),
      limit(100)
    );

    const unsubExercises = onSnapshot(
      exercisesQuery,
      (snapshot) => {
        const customExercises: Exercise[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || 'Ejercicio'),
            muscleGroup: data.muscleGroup as Exercise['muscleGroup'],
            equipment: data.equipment as Exercise['equipment'],
            defaultRestSeconds:
              typeof data.defaultRestSeconds === 'number' ? data.defaultRestSeconds : 90,
            isCustom: true,
          };
        });
        setExercises([...customExercises, ...DEFAULT_EXERCISES]);
      },
      (error) => {
        reportCloudError(error, OperationType.LIST, exercisesPath);
      }
    );

    const creatinePath = `users/${uid}/creatineLogs`;
    const creatineQuery = query(
      collection(db, 'users', uid, 'creatineLogs'),
      where('userId', '==', uid),
      limit(180)
    );

    const unsubCreatine = onSnapshot(
      creatineQuery,
      (snapshot) => {
        const logs: CreatineLog[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            date: String(data.date || d.id),
            grams: typeof data.grams === 'number' ? data.grams : 5,
            takenAt: String(data.takenAt || '08:00'),
            notes: data.notes ? String(data.notes) : undefined,
          };
        });
        setCreatineLogs(sortCreatineDesc(logs));
      },
      (error) => {
        reportCloudError(error, OperationType.LIST, creatinePath);
      }
    );

    return () => {
      unsubWorkouts();
      unsubExercises();
      unsubCreatine();
    };
  }, [authReady, uid, profileReadyUid, reportCloudError]);

  // Rest Timer Interval
  useEffect(() => {
    if (!restTimer.isActive || restTimer.isPaused) return;

    const interval = setInterval(() => {
      setRestTimer((prev) => {
        if (!prev.isActive || prev.isPaused) return prev;

        if (prev.remainingSeconds <= 1) {
          if (settings.soundEnabled) {
            sounds.playComplete();
          }
          return {
            ...prev,
            isActive: false,
            remainingSeconds: 0,
          };
        }

        if (prev.remainingSeconds <= 4 && settings.soundEnabled) {
          sounds.playBeep(520, 0.08);
        }

        return {
          ...prev,
          remainingSeconds: prev.remainingSeconds - 1,
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [restTimer.isActive, restTimer.isPaused, settings.soundEnabled]);

  const cancelRestTimer = useCallback(() => {
    setRestTimer({
      isActive: false,
      isPaused: false,
      remainingSeconds: 0,
      totalSeconds: 0,
      exerciseName: '',
      setNumber: 0,
    });
  }, []);

  const persistWorkoutToCloud = useCallback(
    async (session: WorkoutSession) => {
      if (!uid) return;
      const { docId, data } = buildWorkoutPayload(uid, session, serverTimestamp(), true);
      const path = `users/${uid}/workouts/${docId}`;
      try {
        setSyncStatus('syncing');
        await setDoc(doc(db, 'users', uid, 'workouts', docId), data);
        setSyncStatus('synced');
      } catch (error) {
        reportCloudError(error, OperationType.CREATE, path);
      }
    },
    [uid, reportCloudError]
  );

  const migrateLocalWorkoutsToCloud = useCallback(async (): Promise<number> => {
    if (!uid) return 0;
    const cloudIds = new Set(workouts.map((w) => w.id));
    const localOnly = readLocalCustomWorkoutsOnly().filter((w) => !cloudIds.has(w.id));
    if (localOnly.length === 0) return 0;

    const batch = writeBatch(db);
    const toUpload = localOnly.slice(0, 100);
    for (const session of toUpload) {
      const { docId, data } = buildWorkoutPayload(uid, session, serverTimestamp(), true);
      batch.set(doc(db, 'users', uid, 'workouts', docId), data);
    }

    const path = `users/${uid}/workouts`;
    try {
      setSyncStatus('syncing');
      await batch.commit();
      setLocalPendingMigrationCount(0);
      setSyncStatus('synced');
      return toUpload.length;
    } catch (error) {
      reportCloudError(error, OperationType.WRITE, path);
      return 0;
    }
  }, [uid, workouts, reportCloudError]);

  // Actions
  const startNewWorkout = (title = 'Entrenamiento Libre', routineTag = 'General') => {
    const today = new Date().toISOString().split('T')[0];
    const nowTime = formatCurrentTimeHHMM();

    const newSession: WorkoutSession = {
      id: 'session-' + Date.now(),
      date: today,
      startTime: nowTime,
      title,
      routineTag,
      exercises: [],
      notes: '',
    };
    setActiveWorkout(newSession);
  };

  const startFromTemplate = (template: RoutineTemplate) => {
    const today = new Date().toISOString().split('T')[0];
    const nowTime = formatCurrentTimeHHMM();

    const newExercises: WorkoutExercise[] = template.exercises.map((templateEx, idx) => {
      const sets: WorkoutSet[] = [];
      const count = templateEx.targetSets || 3;
      const weight = templateEx.suggestedWeight ?? 20;

      let defaultReps = 8;
      const match = templateEx.targetReps.match(/\d+/);
      if (match) defaultReps = parseInt(match[0], 10);

      for (let s = 1; s <= count; s++) {
        sets.push({
          id: `set-${Date.now()}-${idx}-${s}`,
          setNumber: s,
          setType: s === 1 && count >= 4 ? 'warmup' : 'normal',
          weight,
          reps: defaultReps,
          completed: false,
        });
      }

      return {
        id: `wex-${Date.now()}-${idx}`,
        exerciseId: templateEx.exerciseId,
        exerciseName: templateEx.exerciseName,
        muscleGroup: templateEx.muscleGroup,
        sets,
        notes: `Objetivo: ${templateEx.targetReps} reps`,
      };
    });

    const session: WorkoutSession = {
      id: 'session-' + Date.now(),
      date: today,
      startTime: nowTime,
      title: template.title,
      routineTag: template.category,
      exercises: newExercises,
      notes: template.description,
    };
    setActiveWorkout(session);
  };

  const startFromPreviousSession = (session: WorkoutSession) => {
    const today = new Date().toISOString().split('T')[0];
    const nowTime = formatCurrentTimeHHMM();

    const clonedExercises: WorkoutExercise[] = session.exercises.map((ex, exIdx) => ({
      id: `wex-${Date.now()}-${exIdx}`,
      exerciseId: ex.exerciseId,
      exerciseName: ex.exerciseName,
      muscleGroup: ex.muscleGroup,
      sets: ex.sets.map((set, sIdx) => ({
        id: `set-${Date.now()}-${exIdx}-${sIdx}`,
        setNumber: set.setNumber,
        setType: set.setType,
        weight: set.weight,
        reps: set.reps,
        completed: false,
        isPersonalRecord: false,
      })),
      notes: ex.notes,
    }));

    const newSession: WorkoutSession = {
      id: 'session-' + Date.now(),
      date: today,
      startTime: nowTime,
      title: session.title,
      routineTag: session.routineTag,
      exercises: clonedExercises,
      notes: `Repetición de sesión del ${session.date}`,
    };

    setActiveWorkout(newSession);
  };

  const updateActiveWorkout = (updated: WorkoutSession) => {
    setActiveWorkout(updated);
  };

  const finishActiveWorkout = () => {
    if (!activeWorkout) return null;

    const endTime = formatCurrentTimeHHMM();

    let duration = 60;
    try {
      const [startH, startM] = activeWorkout.startTime.split(':').map(Number);
      const [endH, endM] = endTime.split(':').map(Number);
      const diff = endH * 60 + endM - (startH * 60 + startM);
      if (diff > 0 && diff < 300) duration = diff;
    } catch {
      // fallback
    }

    const completedSession: WorkoutSession = {
      ...activeWorkout,
      id: sanitizeId(activeWorkout.id || `session-${Date.now()}`, 'session'),
      endTime,
      durationMinutes: duration,
    };

    if (uid) {
      void persistWorkoutToCloud(completedSession);
    } else {
      setWorkouts((prev) => [completedSession, ...prev]);
    }

    setActiveWorkout(null);
    cancelRestTimer();

    if (settings.soundEnabled) {
      sounds.playPRFanfare();
    }
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });

    return completedSession;
  };

  const discardActiveWorkout = () => {
    setActiveWorkout(null);
    cancelRestTimer();
  };

  const savePastWorkout = (session: WorkoutSession) => {
    if (uid) {
      void persistWorkoutToCloud(session);
      return;
    }
    setWorkouts((prev) => {
      const exists = prev.some((w) => w.id === session.id);
      if (exists) {
        return prev.map((w) => (w.id === session.id ? session : w));
      }
      return [session, ...prev];
    });
  };

  const deleteWorkout = (id: string) => {
    if (uid) {
      const docId = sanitizeId(id, 'session');
      const path = `users/${uid}/workouts/${docId}`;
      setSyncStatus('syncing');
      deleteDoc(doc(db, 'users', uid, 'workouts', docId))
        .then(() => setSyncStatus('synced'))
        .catch((error) => reportCloudError(error, OperationType.DELETE, path));
      return;
    }
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
  };

  // Set & Exercise management in active workout
  const addExerciseToActive = (exercise: Exercise) => {
    if (!activeWorkout) return;

    let suggestedWeight = 20;
    for (const w of workouts) {
      const found = w.exercises.find((e) => e.exerciseId === exercise.id);
      if (found && found.sets.length > 0) {
        const lastSet = found.sets[found.sets.length - 1];
        if (lastSet.weight > 0) {
          suggestedWeight = lastSet.weight;
          break;
        }
      }
    }

    const newEx: WorkoutExercise = {
      id: 'wex-' + Date.now(),
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      muscleGroup: exercise.muscleGroup,
      sets: [
        {
          id: 'set-' + Date.now() + '-1',
          setNumber: 1,
          setType: 'normal',
          weight: suggestedWeight,
          reps: 10,
          completed: false,
        },
      ],
    };

    setActiveWorkout({
      ...activeWorkout,
      exercises: [...activeWorkout.exercises, newEx],
    });
  };

  const removeExerciseFromActive = (exerciseId: string) => {
    if (!activeWorkout) return;
    setActiveWorkout({
      ...activeWorkout,
      exercises: activeWorkout.exercises.filter(
        (e) => e.id !== exerciseId && e.exerciseId !== exerciseId
      ),
    });
  };

  const addSetToExercise = (exerciseId: string) => {
    if (!activeWorkout) return;

    const nextExercises = activeWorkout.exercises.map((ex) => {
      if (ex.id !== exerciseId && ex.exerciseId !== exerciseId) return ex;

      const lastSet = ex.sets[ex.sets.length - 1];
      const nextSetNumber = ex.sets.length + 1;
      const newSet: WorkoutSet = {
        id: `set-${Date.now()}-${nextSetNumber}`,
        setNumber: nextSetNumber,
        setType: 'normal',
        weight: lastSet ? lastSet.weight : 20,
        reps: lastSet ? lastSet.reps : 10,
        completed: false,
      };

      return {
        ...ex,
        sets: [...ex.sets, newSet],
      };
    });

    setActiveWorkout({
      ...activeWorkout,
      exercises: nextExercises,
    });
  };

  const removeSetFromExercise = (exerciseId: string, setId: string) => {
    if (!activeWorkout) return;

    const nextExercises = activeWorkout.exercises.map((ex) => {
      if (ex.id !== exerciseId && ex.exerciseId !== exerciseId) return ex;

      const filtered = ex.sets.filter((s) => s.id !== setId);
      const renumbered = filtered.map((s, idx) => ({ ...s, setNumber: idx + 1 }));
      return { ...ex, sets: renumbered };
    });

    setActiveWorkout({
      ...activeWorkout,
      exercises: nextExercises,
    });
  };

  const updateSet = (exerciseId: string, setId: string, updates: Partial<WorkoutSet>) => {
    if (!activeWorkout) return;

    const nextExercises = activeWorkout.exercises.map((ex) => {
      if (ex.id !== exerciseId && ex.exerciseId !== exerciseId) return ex;

      const updatedSets = ex.sets.map((s) => {
        if (s.id !== setId) return s;
        const merged = { ...s, ...updates };

        if (merged.completed && (updates.weight !== undefined || updates.reps !== undefined)) {
          const isPR = checkIsSetPR(ex.exerciseId, merged.weight, merged.reps, personalRecords);
          merged.isPersonalRecord = isPR;
        }

        return merged;
      });

      return { ...ex, sets: updatedSets };
    });

    setActiveWorkout({
      ...activeWorkout,
      exercises: nextExercises,
    });
  };

  const startRestTimer = (seconds: number, exerciseName = '', setNumber = 0) => {
    setRestTimer({
      isActive: true,
      isPaused: false,
      remainingSeconds: seconds,
      totalSeconds: seconds,
      exerciseName,
      setNumber,
    });
  };

  const completeSet = (exerciseId: string, setId: string) => {
    if (!activeWorkout) return;

    let targetExercise: WorkoutExercise | undefined;
    let targetSet: WorkoutSet | undefined;

    const nextExercises = activeWorkout.exercises.map((ex) => {
      if (ex.id !== exerciseId && ex.exerciseId !== exerciseId) return ex;
      targetExercise = ex;

      const updatedSets = ex.sets.map((s) => {
        if (s.id !== setId) return s;

        const nextCompleted = !s.completed;
        const isPR = nextCompleted
          ? checkIsSetPR(ex.exerciseId, s.weight, s.reps, personalRecords)
          : false;
        targetSet = { ...s, completed: nextCompleted, isPersonalRecord: isPR };
        return targetSet;
      });

      return { ...ex, sets: updatedSets };
    });

    setActiveWorkout({
      ...activeWorkout,
      exercises: nextExercises,
    });

    if (targetSet && targetSet.completed) {
      if (targetSet.isPersonalRecord) {
        if (settings.soundEnabled) sounds.playPRFanfare();
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      } else {
        if (settings.soundEnabled) sounds.playBeep(660, 0.12);
      }

      const catalogEx = exercises.find((e) => e.id === targetExercise?.exerciseId);
      const restTime = catalogEx?.defaultRestSeconds || settings.defaultRestSeconds;
      startRestTimer(restTime, targetExercise?.exerciseName, targetSet.setNumber);
    }
  };

  // Add custom exercise
  const addCustomExercise = (newEx: Omit<Exercise, 'id'>): Exercise => {
    const id = 'custom-' + Date.now();
    const created: Exercise = { ...newEx, id, isCustom: true };

    if (uid) {
      const { docId, data } = buildCustomExercisePayload(uid, created, serverTimestamp(), true);
      const path = `users/${uid}/exercises/${docId}`;
      setDoc(doc(db, 'users', uid, 'exercises', docId), data).catch((error) =>
        reportCloudError(error, OperationType.CREATE, path)
      );
    } else {
      setExercises((prev) => [created, ...prev]);
    }

    return created;
  };

  // Creatine tracking actions
  const logCreatine = (date?: string, grams?: number, notes?: string) => {
    const targetDate = date || getLocalDateString();
    const amount = Math.max(
      0.5,
      Math.min(30, Math.round((grams ?? settings.dailyCreatineGrams ?? 5) * 10) / 10)
    );
    const takenAt = formatCurrentTimeHHMM();
    const existingLog = creatineLogs.find((l) => l.date === targetDate);
    const nextLog: CreatineLog = {
      id: targetDate,
      date: targetDate,
      grams: amount,
      takenAt,
      notes: notes?.trim() ? notes.trim().slice(0, 200) : undefined,
    };

    if (settings.soundEnabled) {
      sounds.playBeep(740, 0.12);
    }

    if (uid) {
      const path = `users/${uid}/creatineLogs/${targetDate}`;
      setSyncStatus('syncing');
      if (existingLog) {
        const updatePayload: Record<string, unknown> = {
          grams: nextLog.grams,
          takenAt: nextLog.takenAt,
          updatedAt: serverTimestamp(),
        };
        if (nextLog.notes) {
          updatePayload.notes = nextLog.notes;
        }
        updateDoc(doc(db, 'users', uid, 'creatineLogs', targetDate), updatePayload)
          .then(() => setSyncStatus('synced'))
          .catch((error) => reportCloudError(error, OperationType.UPDATE, path));
      } else {
        const { docId, data } = buildCreatineLogPayload(uid, nextLog, serverTimestamp(), true);
        setDoc(doc(db, 'users', uid, 'creatineLogs', docId), data)
          .then(() => setSyncStatus('synced'))
          .catch((error) => reportCloudError(error, OperationType.CREATE, path));
      }
      return;
    }

    setCreatineLogs((prev) => {
      const filtered = prev.filter((l) => l.date !== targetDate);
      return sortCreatineDesc([nextLog, ...filtered]);
    });
  };

  const removeCreatineLog = (date: string) => {
    if (uid) {
      const docId = sanitizeId(date, 'creatine');
      const path = `users/${uid}/creatineLogs/${docId}`;
      setSyncStatus('syncing');
      deleteDoc(doc(db, 'users', uid, 'creatineLogs', docId))
        .then(() => setSyncStatus('synced'))
        .catch((error) => reportCloudError(error, OperationType.DELETE, path));
      return;
    }

    setCreatineLogs((prev) => prev.filter((l) => l.date !== date));
  };

  // Rest Timer Controls
  const pauseRestTimer = () => {
    setRestTimer((prev) => ({ ...prev, isPaused: true }));
  };

  const resumeRestTimer = () => {
    setRestTimer((prev) => ({ ...prev, isPaused: false }));
  };

  const adjustRestTimer = (delta: number) => {
    setRestTimer((prev) => {
      const nextRemaining = Math.max(5, prev.remainingSeconds + delta);
      const nextTotal = Math.max(nextRemaining, prev.totalSeconds + (delta > 0 ? delta : 0));
      return {
        ...prev,
        remainingSeconds: nextRemaining,
        totalSeconds: nextTotal,
      };
    });
  };

  // Settings (synced to users/{uid} when authenticated)
  const persistSettingsUpdate = (partial: Partial<UserSettings>) => {
    if (!uid || profileReadyUid !== uid) return;
    const path = `users/${uid}`;
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (partial.weightUnit !== undefined) {
      payload.weightUnit = partial.weightUnit === 'lb' ? 'lb' : 'kg';
    }
    if (partial.soundEnabled !== undefined) {
      payload.soundEnabled = Boolean(partial.soundEnabled);
    }
    if (partial.defaultRestSeconds !== undefined) {
      payload.defaultRestSeconds = Math.max(15, Math.min(600, Math.round(partial.defaultRestSeconds)));
    }
    if (partial.dailyCreatineGrams !== undefined) {
      payload.dailyCreatineGrams = Math.max(
        1,
        Math.min(30, Math.round(partial.dailyCreatineGrams * 2) / 2)
      );
    }
    updateDoc(doc(db, 'users', uid), payload).catch((error) =>
      reportCloudError(error, OperationType.UPDATE, path)
    );
  };

  const setWeightUnit = (unit: 'kg' | 'lb') => {
    setSettings((prev) => ({ ...prev, weightUnit: unit }));
    persistSettingsUpdate({ weightUnit: unit });
  };

  const setSoundEnabled = (enabled: boolean) => {
    setSettings((prev) => ({ ...prev, soundEnabled: enabled }));
    persistSettingsUpdate({ soundEnabled: enabled });
  };

  const setDefaultRestSeconds = (seconds: number) => {
    setSettings((prev) => ({ ...prev, defaultRestSeconds: seconds }));
    persistSettingsUpdate({ defaultRestSeconds: seconds });
  };

  const setDailyCreatineGrams = (grams: number) => {
    const clean = Math.max(1, Math.min(30, Math.round(grams * 2) / 2));
    setSettings((prev) => ({ ...prev, dailyCreatineGrams: clean }));
    persistSettingsUpdate({ dailyCreatineGrams: clean });
  };

  const resetToSampleData = async () => {
    const samples = generateInitialSampleWorkouts();
    setActiveWorkout(null);
    cancelRestTimer();

    if (uid) {
      // Seed at most 10 sample docs via explicit user action
      const capped = samples.slice(-10);
      const batch = writeBatch(db);
      for (const s of capped) {
        const { docId, data } = buildWorkoutPayload(uid, s, serverTimestamp(), true);
        batch.set(doc(db, 'users', uid, 'workouts', docId), data);
      }
      const path = `users/${uid}/workouts`;
      try {
        setSyncStatus('syncing');
        await batch.commit();
        setSyncStatus('synced');
      } catch (error) {
        reportCloudError(error, OperationType.WRITE, path);
      }
      return;
    }

    setWorkouts(samples);
    setExercises(DEFAULT_EXERCISES);
  };

  const clearAllData = async () => {
    setActiveWorkout(null);
    cancelRestTimer();
    localStorage.removeItem(ACTIVE_WORKOUT_KEY);

    if (uid) {
      const batch = writeBatch(db);
      for (const w of workouts) {
        batch.delete(doc(db, 'users', uid, 'workouts', sanitizeId(w.id, 'session')));
      }
      const path = `users/${uid}/workouts`;
      try {
        setSyncStatus('syncing');
        await batch.commit();
        setSyncStatus('synced');
      } catch (error) {
        reportCloudError(error, OperationType.DELETE, path);
      }
      return;
    }

    setWorkouts([]);
    localStorage.removeItem(WORKOUTS_KEY);
  };

  const importBackup = async (data: {
    workouts: WorkoutSession[];
    exercises?: Exercise[];
    creatineLogs?: CreatineLog[];
    settings?: UserSettings;
  }) => {
    if (uid) {
      const batch = writeBatch(db);
      if (Array.isArray(data.workouts)) {
        for (const w of data.workouts.slice(0, 150)) {
          const { docId, data: payload } = buildWorkoutPayload(uid, w, serverTimestamp(), true);
          batch.set(doc(db, 'users', uid, 'workouts', docId), payload);
        }
      }
      if (Array.isArray(data.exercises)) {
        const customOnly = data.exercises.filter((e) => e.isCustom);
        for (const ex of customOnly.slice(0, 50)) {
          const { docId, data: payload } = buildCustomExercisePayload(
            uid,
            ex,
            serverTimestamp(),
            true
          );
          batch.set(doc(db, 'users', uid, 'exercises', docId), payload);
        }
      }
      if (Array.isArray(data.creatineLogs)) {
        for (const log of data.creatineLogs.slice(0, 120)) {
          const { docId, data: payload } = buildCreatineLogPayload(
            uid,
            log,
            serverTimestamp(),
            true
          );
          batch.set(doc(db, 'users', uid, 'creatineLogs', docId), payload);
        }
      }
      const path = `users/${uid}/workouts`;
      try {
        setSyncStatus('syncing');
        await batch.commit();
        if (data.settings) {
          setSettings(data.settings);
          persistSettingsUpdate(data.settings);
        }
        setSyncStatus('synced');
      } catch (error) {
        reportCloudError(error, OperationType.WRITE, path);
      }
      return;
    }

    if (Array.isArray(data.workouts)) {
      setWorkouts(data.workouts);
    }
    if (Array.isArray(data.exercises)) {
      setExercises(data.exercises);
    }
    if (Array.isArray(data.creatineLogs)) {
      setCreatineLogs(sortCreatineDesc(data.creatineLogs));
    }
    if (data.settings) {
      setSettings(data.settings);
    }
  };

  return (
    <WorkoutContext.Provider
      value={{
        workouts,
        exercises,
        creatineLogs,
        settings,
        personalRecords,
        activeWorkout,
        restTimer,
        syncStatus,
        syncError,
        clearSyncError: () => setSyncError(null),
        localPendingMigrationCount,
        migrateLocalWorkoutsToCloud,
        startNewWorkout,
        startFromTemplate,
        startFromPreviousSession,
        updateActiveWorkout,
        finishActiveWorkout,
        discardActiveWorkout,
        savePastWorkout,
        deleteWorkout,
        addExerciseToActive,
        removeExerciseFromActive,
        addSetToExercise,
        removeSetFromExercise,
        updateSet,
        completeSet,
        addCustomExercise,
        logCreatine,
        removeCreatineLog,
        startRestTimer,
        pauseRestTimer,
        resumeRestTimer,
        adjustRestTimer,
        cancelRestTimer,
        setWeightUnit,
        setSoundEnabled,
        setDefaultRestSeconds,
        setDailyCreatineGrams,
        resetToSampleData,
        clearAllData,
        importBackup,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
};

export const useWorkout = () => {
  const context = useContext(WorkoutContext);
  if (!context) {
    throw new Error('useWorkout must be used within a WorkoutProvider');
  }
  return context;
};
