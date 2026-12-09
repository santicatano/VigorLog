import { Exercise, RoutineTemplate } from '../types/workout';

export const DEFAULT_EXERCISES: Exercise[] = [
  // Pecho
  { id: 'bench-press', name: 'Press de Banca Plano con Barra', muscleGroup: 'pecho', equipment: 'barra', defaultRestSeconds: 120 },
  { id: 'incline-dumbbell-press', name: 'Press Inclinado con Mancuernas', muscleGroup: 'pecho', equipment: 'mancuerna', defaultRestSeconds: 90 },
  { id: 'dips', name: 'Fondos en Paralelas (Dips)', muscleGroup: 'pecho', equipment: 'peso_corporal', defaultRestSeconds: 90 },
  { id: 'cable-crossover', name: 'Cruces de Polea Alta / Aperturas', muscleGroup: 'pecho', equipment: 'polea', defaultRestSeconds: 60 },
  { id: 'chest-press-machine', name: 'Press de Pecho en Máquina Convergente', muscleGroup: 'pecho', equipment: 'maquina', defaultRestSeconds: 75 },
  { id: 'pushups', name: 'Flexiones de Pecho (Push-ups)', muscleGroup: 'pecho', equipment: 'peso_corporal', defaultRestSeconds: 60 },

  // Espalda
  { id: 'deadlift', name: 'Peso Muerto Convencional', muscleGroup: 'espalda', equipment: 'barra', defaultRestSeconds: 180 },
  { id: 'barbell-row', name: 'Remo con Barra (Pendlay o 45°)', muscleGroup: 'espalda', equipment: 'barra', defaultRestSeconds: 90 },
  { id: 'pullups', name: 'Dominadas Pronas / Pull-ups', muscleGroup: 'espalda', equipment: 'peso_corporal', defaultRestSeconds: 120 },
  { id: 'lat-pulldown', name: 'Jalón al Pecho en Polea Alta', muscleGroup: 'espalda', equipment: 'polea', defaultRestSeconds: 75 },
  { id: 'seated-cable-row', name: 'Remo en Polea Baja Sentado', muscleGroup: 'espalda', equipment: 'polea', defaultRestSeconds: 75 },
  { id: 'dumbbell-row', name: 'Remo Unilateral con Mancuerna', muscleGroup: 'espalda', equipment: 'mancuerna', defaultRestSeconds: 60 },

  // Piernas
  { id: 'barbell-squat', name: 'Sentadilla Trasera con Barra (Squat)', muscleGroup: 'piernas', equipment: 'barra', defaultRestSeconds: 180 },
  { id: 'leg-press', name: 'Prensa de Piernas Inclinada 45°', muscleGroup: 'piernas', equipment: 'maquina', defaultRestSeconds: 120 },
  { id: 'romanian-deadlift', name: 'Peso Muerto Rumano con Barra (RDL)', muscleGroup: 'piernas', equipment: 'barra', defaultRestSeconds: 90 },
  { id: 'bulgarian-split-squat', name: 'Sentadilla Búlgara con Mancuernas', muscleGroup: 'piernas', equipment: 'mancuerna', defaultRestSeconds: 90 },
  { id: 'leg-extension', name: 'Extensión de Cuádriceps en Máquina', muscleGroup: 'piernas', equipment: 'maquina', defaultRestSeconds: 60 },
  { id: 'lying-leg-curl', name: 'Curl Femoral Tumbado', muscleGroup: 'piernas', equipment: 'maquina', defaultRestSeconds: 60 },
  { id: 'standing-calf-raise', name: 'Elevación de Talones para Gemelos', muscleGroup: 'piernas', equipment: 'maquina', defaultRestSeconds: 45 },

  // Hombros
  { id: 'overhead-press', name: 'Press Militar de Pie con Barra (OHP)', muscleGroup: 'hombros', equipment: 'barra', defaultRestSeconds: 120 },
  { id: 'dumbbell-shoulder-press', name: 'Press de Hombros Sentado con Mancuernas', muscleGroup: 'hombros', equipment: 'mancuerna', defaultRestSeconds: 90 },
  { id: 'lateral-raise', name: 'Elevaciones Laterales con Mancuernas', muscleGroup: 'hombros', equipment: 'mancuerna', defaultRestSeconds: 60 },
  { id: 'face-pull', name: 'Face Pull con Cuerda en Polea', muscleGroup: 'hombros', equipment: 'polea', defaultRestSeconds: 60 },
  { id: 'reverse-fly', name: 'Pájaros / Deltoides Posterior en Máquina', muscleGroup: 'hombros', equipment: 'maquina', defaultRestSeconds: 60 },

  // Brazos
  { id: 'ez-bar-curl', name: 'Curl de Bíceps con Barra Z', muscleGroup: 'brazos', equipment: 'barra', defaultRestSeconds: 60 },
  { id: 'hammer-curl', name: 'Curl Martillo con Mancuernas', muscleGroup: 'brazos', equipment: 'mancuerna', defaultRestSeconds: 60 },
  { id: 'incline-dumbbell-curl', name: 'Curl Inclinado en Banco con Mancuernas', muscleGroup: 'brazos', equipment: 'mancuerna', defaultRestSeconds: 60 },
  { id: 'skull-crusher', name: 'Press Francés con Barra Z (Skullcrusher)', muscleGroup: 'brazos', equipment: 'barra', defaultRestSeconds: 75 },
  { id: 'triceps-pushdown', name: 'Extensión de Tríceps en Polea Alta', muscleGroup: 'brazos', equipment: 'polea', defaultRestSeconds: 60 },
  { id: 'overhead-triceps-ext', name: 'Extensión de Tríceps por encima de la cabeza', muscleGroup: 'brazos', equipment: 'polea', defaultRestSeconds: 60 },

  // Core
  { id: 'hanging-leg-raise', name: 'Elevaciones de Piernas Colgado', muscleGroup: 'core', equipment: 'peso_corporal', defaultRestSeconds: 60 },
  { id: 'cable-woodchopper', name: 'Leñador en Polea (Woodchopper)', muscleGroup: 'core', equipment: 'polea', defaultRestSeconds: 60 },
  { id: 'ab-wheel', name: 'Rueda Abdominal (Ab Wheel Rollout)', muscleGroup: 'core', equipment: 'peso_corporal', defaultRestSeconds: 60 },
  { id: 'plank', name: 'Plancha Abdominal Isométrica', muscleGroup: 'core', equipment: 'peso_corporal', defaultRestSeconds: 60 },
];

export const ROUTINE_TEMPLATES: RoutineTemplate[] = [
  {
    id: 'push-day',
    title: 'Rutina Empuje (Push Day)',
    category: 'Push / Pull / Legs',
    description: 'Enfocada en pectoral, deltoides anterior/lateral y tríceps con sobrecarga progresiva.',
    exercises: [
      { exerciseId: 'bench-press', exerciseName: 'Press de Banca Plano con Barra', muscleGroup: 'pecho', targetSets: 4, targetReps: '6-8', suggestedWeight: 75 },
      { exerciseId: 'incline-dumbbell-press', exerciseName: 'Press Inclinado con Mancuernas', muscleGroup: 'pecho', targetSets: 3, targetReps: '8-10', suggestedWeight: 26 },
      { exerciseId: 'dumbbell-shoulder-press', exerciseName: 'Press de Hombros Sentado con Mancuernas', muscleGroup: 'hombros', targetSets: 3, targetReps: '8-10', suggestedWeight: 22 },
      { exerciseId: 'lateral-raise', exerciseName: 'Elevaciones Laterales con Mancuernas', muscleGroup: 'hombros', targetSets: 4, targetReps: '12-15', suggestedWeight: 10 },
      { exerciseId: 'triceps-pushdown', exerciseName: 'Extensión de Tríceps en Polea Alta', muscleGroup: 'brazos', targetSets: 3, targetReps: '10-12', suggestedWeight: 25 },
    ]
  },
  {
    id: 'pull-day',
    title: 'Rutina Tirón (Pull Day)',
    category: 'Push / Pull / Legs',
    description: 'Espalda completa, deltoides posterior, trapecios y bíceps con énfasis en tracción.',
    exercises: [
      { exerciseId: 'deadlift', exerciseName: 'Peso Muerto Convencional', muscleGroup: 'espalda', targetSets: 4, targetReps: '5', suggestedWeight: 110 },
      { exerciseId: 'pullups', exerciseName: 'Dominadas Pronas / Pull-ups', muscleGroup: 'espalda', targetSets: 3, targetReps: '6-8', suggestedWeight: 0 },
      { exerciseId: 'barbell-row', exerciseName: 'Remo con Barra (Pendlay o 45°)', muscleGroup: 'espalda', targetSets: 3, targetReps: '8-10', suggestedWeight: 65 },
      { exerciseId: 'face-pull', exerciseName: 'Face Pull con Cuerda en Polea', muscleGroup: 'hombros', targetSets: 4, targetReps: '12-15', suggestedWeight: 20 },
      { exerciseId: 'ez-bar-curl', exerciseName: 'Curl de Bíceps con Barra Z', muscleGroup: 'brazos', targetSets: 3, targetReps: '10-12', suggestedWeight: 30 },
    ]
  },
  {
    id: 'legs-day',
    title: 'Rutina Piernas & Core (Legs Day)',
    category: 'Push / Pull / Legs',
    description: 'Cuádriceps, cadena posterior (isquiosurales, glúteos), gemelos y abdomen.',
    exercises: [
      { exerciseId: 'barbell-squat', exerciseName: 'Sentadilla Trasera con Barra (Squat)', muscleGroup: 'piernas', targetSets: 4, targetReps: '6-8', suggestedWeight: 95 },
      { exerciseId: 'romanian-deadlift', exerciseName: 'Peso Muerto Rumano con Barra (RDL)', muscleGroup: 'piernas', targetSets: 3, targetReps: '8-10', suggestedWeight: 80 },
      { exerciseId: 'leg-press', exerciseName: 'Prensa de Piernas Inclinada 45°', muscleGroup: 'piernas', targetSets: 3, targetReps: '10-12', suggestedWeight: 160 },
      { exerciseId: 'lying-leg-curl', exerciseName: 'Curl Femoral Tumbado', muscleGroup: 'piernas', targetSets: 3, targetReps: '12', suggestedWeight: 45 },
      { exerciseId: 'standing-calf-raise', exerciseName: 'Elevación de Talones para Gemelos', muscleGroup: 'piernas', targetSets: 4, targetReps: '15', suggestedWeight: 50 },
      { exerciseId: 'hanging-leg-raise', exerciseName: 'Elevaciones de Piernas Colgado', muscleGroup: 'core', targetSets: 3, targetReps: '12-15', suggestedWeight: 0 },
    ]
  },
  {
    id: 'full-body',
    title: 'Rutina Full Body (Cuerpo Completo)',
    category: 'Full Body',
    description: 'Entrenamiento equilibrado de alta eficiencia trabajando los grandes grupos musculares.',
    exercises: [
      { exerciseId: 'barbell-squat', exerciseName: 'Sentadilla Trasera con Barra (Squat)', muscleGroup: 'piernas', targetSets: 3, targetReps: '6-8', suggestedWeight: 90 },
      { exerciseId: 'bench-press', exerciseName: 'Press de Banca Plano con Barra', muscleGroup: 'pecho', targetSets: 3, targetReps: '8', suggestedWeight: 72.5 },
      { exerciseId: 'lat-pulldown', exerciseName: 'Jalón al Pecho en Polea Alta', muscleGroup: 'espalda', targetSets: 3, targetReps: '8-10', suggestedWeight: 60 },
      { exerciseId: 'overhead-press', exerciseName: 'Press Militar de Pie con Barra (OHP)', muscleGroup: 'hombros', targetSets: 3, targetReps: '8', suggestedWeight: 42.5 },
      { exerciseId: 'ab-wheel', exerciseName: 'Rueda Abdominal (Ab Wheel Rollout)', muscleGroup: 'core', targetSets: 3, targetReps: '10', suggestedWeight: 0 },
    ]
  }
];
