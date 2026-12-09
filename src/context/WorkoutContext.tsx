import React, { createContext, useContext, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { DEFAULT_EXERCISES } from '../data/defaultExercises';
import { generateInitialSampleWorkouts } from '../data/sampleWorkouts';
import {
  Exercise,
  PersonalRecord,
  RoutineTemplate,
  UserSettings,
  WorkoutExercise,
  WorkoutSession,
  WorkoutSet,
} from '../types/workout';
import { sounds } from '../utils/audio';
import { calculatePersonalRecords, checkIsSetPR } from '../utils/workoutCalculations';

interface RestTimerState {
  isActive: boolean;
  isPaused: boolean;
  remainingSeconds: number;
  totalSeconds: number;
  exerciseName: string;
  setNumber: number;
}

interface WorkoutContextType {
  workouts: WorkoutSession[];
  exercises: Exercise[];
  settings: UserSettings;
  personalRecords: Record<string, PersonalRecord>;
  activeWorkout: WorkoutSession | null;
  restTimer: RestTimerState;
  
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
  resetToSampleData: () => void;
  clearAllData: () => void;
  importBackup: (data: { workouts: WorkoutSession[]; exercises?: Exercise[]; settings?: UserSettings }) => void;
}

const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);

const WORKOUTS_KEY = 'vigorlog_workouts_v1';
const EXERCISES_KEY = 'vigorlog_exercises_v1';
const SETTINGS_KEY = 'vigorlog_settings_v1';
const ACTIVE_WORKOUT_KEY = 'vigorlog_active_workout_v1';

export const WorkoutProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Settings State
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return { weightUnit: 'kg', defaultRestSeconds: 90, soundEnabled: true };
  });

  // 2. Exercises Library State
  const [exercises, setExercises] = useState<Exercise[]>(() => {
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
  });

  // 3. Workouts History State
  const [workouts, setWorkouts] = useState<WorkoutSession[]>(() => {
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
  });

  // 4. Active In-Progress Workout State
  const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_WORKOUT_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return null;
  });

  // 5. Rest Timer State
  const [restTimer, setRestTimer] = useState<RestTimerState>({
    isActive: false,
    isPaused: false,
    remainingSeconds: 0,
    totalSeconds: 0,
    exerciseName: '',
    setNumber: 0,
  });

  // Calculate Personal Records
  const personalRecords = React.useMemo(() => {
    return calculatePersonalRecords(workouts);
  }, [workouts]);

  // Sync to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(WORKOUTS_KEY, JSON.stringify(workouts));
    } catch {
      // Storage error
    }
  }, [workouts]);

  useEffect(() => {
    try {
      localStorage.setItem(EXERCISES_KEY, JSON.stringify(exercises));
    } catch {
      // Storage error
    }
  }, [exercises]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Storage error
    }
  }, [settings]);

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

  // Rest Timer Interval
  useEffect(() => {
    if (!restTimer.isActive || restTimer.isPaused) return;

    const interval = setInterval(() => {
      setRestTimer((prev) => {
        if (!prev.isActive || prev.isPaused) return prev;

        if (prev.remainingSeconds <= 1) {
          // Timer finished!
          if (settings.soundEnabled) {
            sounds.playComplete();
          }
          return {
            ...prev,
            isActive: false,
            remainingSeconds: 0,
          };
        }

        // 3-2-1 beep countdown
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

  // Actions
  const startNewWorkout = (title = 'Entrenamiento Libre', routineTag = 'General') => {
    const today = new Date().toISOString().split('T')[0];
    const nowTime = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    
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
    const nowTime = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

    const newExercises: WorkoutExercise[] = template.exercises.map((templateEx, idx) => {
      const sets: WorkoutSet[] = [];
      const count = templateEx.targetSets || 3;
      const weight = templateEx.suggestedWeight ?? 20;
      
      // Extract target reps (e.g. "8-10" -> 8)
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
    const nowTime = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

    // Clone exercises and reset completed flags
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

    const endTime = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    
    // Calculate approximate duration in minutes
    let duration = 60;
    try {
      const [startH, startM] = activeWorkout.startTime.split(':').map(Number);
      const [endH, endM] = endTime.split(':').map(Number);
      const diff = (endH * 60 + endM) - (startH * 60 + startM);
      if (diff > 0 && diff < 300) duration = diff;
    } catch {
      // fallback
    }

    const completedSession: WorkoutSession = {
      ...activeWorkout,
      endTime,
      durationMinutes: duration,
    };

    setWorkouts((prev) => [completedSession, ...prev]);
    setActiveWorkout(null);
    cancelRestTimer();

    // Celebration fanfare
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
    setWorkouts((prev) => {
      const exists = prev.some((w) => w.id === session.id);
      if (exists) {
        return prev.map((w) => (w.id === session.id ? session : w));
      }
      return [session, ...prev];
    });
  };

  const deleteWorkout = (id: string) => {
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
  };

  // Set & Exercise management in active workout
  const addExerciseToActive = (exercise: Exercise) => {
    if (!activeWorkout) return;

    // Check last weight used for this exercise in past workouts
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
      exercises: activeWorkout.exercises.filter((e) => e.id !== exerciseId && e.exerciseId !== exerciseId),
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
      // Renumber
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

        // If weight or reps changed, re-evaluate PR status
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
        const isPR = nextCompleted ? checkIsSetPR(ex.exerciseId, s.weight, s.reps, personalRecords) : false;
        targetSet = { ...s, completed: nextCompleted, isPersonalRecord: isPR };
        return targetSet;
      });

      return { ...ex, sets: updatedSets };
    });

    setActiveWorkout({
      ...activeWorkout,
      exercises: nextExercises,
    });

    // If marked as completed, trigger sound & rest timer
    if (targetSet && targetSet.completed) {
      if (targetSet.isPersonalRecord) {
        if (settings.soundEnabled) sounds.playPRFanfare();
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      } else {
        if (settings.soundEnabled) sounds.playBeep(660, 0.12);
      }

      // Find exercise default rest time
      const catalogEx = exercises.find((e) => e.id === targetExercise?.exerciseId);
      const restTime = catalogEx?.defaultRestSeconds || settings.defaultRestSeconds;
      startRestTimer(restTime, targetExercise?.exerciseName, targetSet.setNumber);
    }
  };

  // Add custom exercise
  const addCustomExercise = (newEx: Omit<Exercise, 'id'>): Exercise => {
    const id = 'custom-' + Date.now();
    const created: Exercise = { ...newEx, id, isCustom: true };
    setExercises((prev) => [created, ...prev]);
    return created;
  };

  // Rest Timer Controls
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

  const cancelRestTimer = () => {
    setRestTimer({
      isActive: false,
      isPaused: false,
      remainingSeconds: 0,
      totalSeconds: 0,
      exerciseName: '',
      setNumber: 0,
    });
  };

  // Settings
  const setWeightUnit = (unit: 'kg' | 'lb') => {
    setSettings((prev) => ({ ...prev, weightUnit: unit }));
  };

  const setSoundEnabled = (enabled: boolean) => {
    setSettings((prev) => ({ ...prev, soundEnabled: enabled }));
  };

  const setDefaultRestSeconds = (seconds: number) => {
    setSettings((prev) => ({ ...prev, defaultRestSeconds: seconds }));
  };

  const resetToSampleData = () => {
    const samples = generateInitialSampleWorkouts();
    setWorkouts(samples);
    setExercises(DEFAULT_EXERCISES);
    setActiveWorkout(null);
    cancelRestTimer();
  };

  const clearAllData = () => {
    setWorkouts([]);
    setActiveWorkout(null);
    cancelRestTimer();
    localStorage.removeItem(WORKOUTS_KEY);
    localStorage.removeItem(ACTIVE_WORKOUT_KEY);
  };

  const importBackup = (data: { workouts: WorkoutSession[]; exercises?: Exercise[]; settings?: UserSettings }) => {
    if (Array.isArray(data.workouts)) {
      setWorkouts(data.workouts);
    }
    if (Array.isArray(data.exercises)) {
      setExercises(data.exercises);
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
        settings,
        personalRecords,
        activeWorkout,
        restTimer,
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
        startRestTimer,
        pauseRestTimer,
        resumeRestTimer,
        adjustRestTimer,
        cancelRestTimer,
        setWeightUnit,
        setSoundEnabled,
        setDefaultRestSeconds,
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
