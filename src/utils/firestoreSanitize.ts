import { CreatineLog, Exercise, MuscleGroup, UserSettings, WorkoutExercise, WorkoutSession, WorkoutSet } from '../types/workout';

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const VALID_DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const VALID_TIME_REGEX = /^[0-9]{1,2}:[0-9]{2}$/;

const ALLOWED_MUSCLES: MuscleGroup[] = ['pecho', 'espalda', 'piernas', 'hombros', 'brazos', 'core'];
const ALLOWED_EQUIPMENT: Exercise['equipment'][] = ['barra', 'mancuerna', 'polea', 'maquina', 'peso_corporal'];

export function formatCurrentTimeHHMM(date = new Date()): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function sanitizeId(raw: string, prefix = 'doc'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  if (cleaned.length > 0 && VALID_ID_REGEX.test(cleaned)) {
    return cleaned;
  }
  return `${prefix}-${Date.now()}`;
}

function sanitizeDate(raw: string): string {
  if (typeof raw === 'string' && VALID_DATE_REGEX.test(raw)) {
    return raw;
  }
  return new Date().toISOString().split('T')[0];
}

function sanitizeTime(raw?: string): string {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (VALID_TIME_REGEX.test(trimmed)) {
      return trimmed.slice(0, 10);
    }
    const match = trimmed.match(/(\d{1,2}):(\d{2})/);
    if (match) {
      return `${match[1].padStart(2, '0')}:${match[2]}`;
    }
  }
  return formatCurrentTimeHHMM();
}

function sanitizeSet(set: WorkoutSet, idx: number): Record<string, unknown> {
  const clean: Record<string, unknown> = {
    id: sanitizeId(set.id || `set-${idx + 1}`, 'set'),
    setNumber: Number.isFinite(set.setNumber) ? Math.max(1, Math.round(set.setNumber)) : idx + 1,
    setType: ['normal', 'warmup', 'failure', 'dropset'].includes(set.setType) ? set.setType : 'normal',
    weight: Number.isFinite(set.weight) ? Math.max(0, Math.min(2000, set.weight)) : 0,
    reps: Number.isFinite(set.reps) ? Math.max(0, Math.min(500, Math.round(set.reps))) : 0,
    completed: Boolean(set.completed),
  };
  if (typeof set.isPersonalRecord === 'boolean') {
    clean.isPersonalRecord = set.isPersonalRecord;
  }
  if (typeof set.rpe === 'number' && Number.isFinite(set.rpe)) {
    clean.rpe = Math.max(1, Math.min(10, set.rpe));
  }
  if (typeof set.notes === 'string' && set.notes.trim().length > 0) {
    clean.notes = set.notes.trim().slice(0, 200);
  }
  return clean;
}

function sanitizeWorkoutExercise(ex: WorkoutExercise, idx: number): Record<string, unknown> {
  const muscleGroup = ALLOWED_MUSCLES.includes(ex.muscleGroup) ? ex.muscleGroup : 'pecho';
  const clean: Record<string, unknown> = {
    id: sanitizeId(ex.id || `wex-${idx + 1}`, 'wex'),
    exerciseId: sanitizeId(ex.exerciseId || `ex-${idx + 1}`, 'ex'),
    exerciseName: (ex.exerciseName || 'Ejercicio').trim().slice(0, 100) || 'Ejercicio',
    muscleGroup,
    sets: Array.isArray(ex.sets) ? ex.sets.slice(0, 40).map((s, sIdx) => sanitizeSet(s, sIdx)) : [],
  };
  if (typeof ex.notes === 'string' && ex.notes.trim().length > 0) {
    clean.notes = ex.notes.trim().slice(0, 200);
  }
  return clean;
}

export function buildUserProfilePayload(
  uid: string,
  settings: UserSettings,
  timestamp: unknown,
  isCreate: boolean
): Record<string, unknown> {
  const rest = Math.max(15, Math.min(600, Math.round(settings.defaultRestSeconds || 90)));
  const dailyCreatineGrams = Math.max(
    1,
    Math.min(30, Math.round((settings.dailyCreatineGrams || 5) * 2) / 2)
  );
  const base: Record<string, unknown> = {
    uid: sanitizeId(uid, 'user'),
    weightUnit: settings.weightUnit === 'lb' ? 'lb' : 'kg',
    defaultRestSeconds: rest,
    soundEnabled: Boolean(settings.soundEnabled),
    dailyCreatineGrams,
    updatedAt: timestamp,
  };
  if (isCreate) {
    base.createdAt = timestamp;
  }
  return base;
}

export function buildWorkoutPayload(
  uid: string,
  session: WorkoutSession,
  timestamp: unknown,
  isCreate: boolean
): { docId: string; data: Record<string, unknown> } {
  const docId = sanitizeId(session.id || `session-${Date.now()}`, 'session');
  const title = (session.title || 'Entrenamiento').trim().slice(0, 120) || 'Entrenamiento';

  const data: Record<string, unknown> = {
    id: docId,
    userId: sanitizeId(uid, 'user'),
    date: sanitizeDate(session.date),
    startTime: sanitizeTime(session.startTime),
    title,
    exercises: Array.isArray(session.exercises)
      ? session.exercises.slice(0, 30).map((ex, idx) => sanitizeWorkoutExercise(ex, idx))
      : [],
    updatedAt: timestamp,
  };

  if (isCreate) {
    data.createdAt = timestamp;
  }

  if (session.endTime) {
    data.endTime = sanitizeTime(session.endTime);
  }

  if (typeof session.durationMinutes === 'number' && Number.isFinite(session.durationMinutes)) {
    data.durationMinutes = Math.max(0, Math.min(600, Math.round(session.durationMinutes)));
  }

  if (typeof session.routineTag === 'string' && session.routineTag.trim().length > 0) {
    data.routineTag = session.routineTag.trim().slice(0, 40);
  }

  if (typeof session.notes === 'string' && session.notes.trim().length > 0) {
    data.notes = session.notes.trim().slice(0, 500);
  }

  return { docId, data };
}

export function buildCustomExercisePayload(
  uid: string,
  exercise: Exercise,
  timestamp: unknown,
  isCreate: boolean
): { docId: string; data: Record<string, unknown> } {
  const docId = sanitizeId(exercise.id || `custom-${Date.now()}`, 'custom');
  const name = (exercise.name || 'Ejercicio').trim().slice(0, 100) || 'Ejercicio';
  const muscleGroup = ALLOWED_MUSCLES.includes(exercise.muscleGroup) ? exercise.muscleGroup : 'pecho';
  const equipment = ALLOWED_EQUIPMENT.includes(exercise.equipment) ? exercise.equipment : 'barra';
  const defaultRestSeconds = Math.max(15, Math.min(600, Math.round(exercise.defaultRestSeconds || 90)));

  const data: Record<string, unknown> = {
    id: docId,
    userId: sanitizeId(uid, 'user'),
    name,
    muscleGroup,
    equipment,
    defaultRestSeconds,
    isCustom: true,
    updatedAt: timestamp,
  };

  if (isCreate) {
    data.createdAt = timestamp;
  }

  return { docId, data };
}

export function buildCreatineLogPayload(
  uid: string,
  log: CreatineLog,
  timestamp: unknown,
  isCreate: boolean
): { docId: string; data: Record<string, unknown> } {
  const dateStr = sanitizeDate(log.date || log.id);
  const grams = Math.max(0.5, Math.min(30, Math.round((Number(log.grams) || 5) * 10) / 10));
  const data: Record<string, unknown> = {
    id: dateStr,
    userId: sanitizeId(uid, 'user'),
    date: dateStr,
    grams,
    takenAt: sanitizeTime(log.takenAt),
    updatedAt: timestamp,
  };

  if (isCreate) {
    data.createdAt = timestamp;
  }

  if (typeof log.notes === 'string' && log.notes.trim().length > 0) {
    data.notes = log.notes.trim().slice(0, 200);
  }

  return { docId: dateStr, data };
}
