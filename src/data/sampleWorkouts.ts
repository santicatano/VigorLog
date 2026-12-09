import { WorkoutSession } from '../types/workout';

/**
 * Generates realistic sample gym workouts for the past 5 weeks relative to the current date.
 * This guarantees charts look immediately alive and intuitive on first launch.
 */
export function generateInitialSampleWorkouts(): WorkoutSession[] {
  const now = new Date();
  const workouts: WorkoutSession[] = [];

  // Helper to format YYYY-MM-DD
  const getDateStr = (daysAgo: number) => {
    const d = new Date(now);
    d.setDate(now.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  // 4 weeks ago
  workouts.push({
    id: 'sample-w4-push',
    date: getDateStr(28),
    startTime: '18:00',
    endTime: '19:15',
    durationMinutes: 75,
    title: 'Push - Pecho y Tríceps',
    routineTag: 'Push',
    exercises: [
      {
        id: 's1',
        exerciseId: 'bench-press',
        exerciseName: 'Press de Banca Plano con Barra',
        muscleGroup: 'pecho',
        sets: [
          { id: 'st1', setNumber: 1, setType: 'warmup', weight: 40, reps: 12, completed: true },
          { id: 'st2', setNumber: 2, setType: 'normal', weight: 70, reps: 8, completed: true },
          { id: 'st3', setNumber: 3, setType: 'normal', weight: 70, reps: 8, completed: true },
          { id: 'st4', setNumber: 4, setType: 'normal', weight: 70, reps: 7, completed: true },
        ],
      },
      {
        id: 's2',
        exerciseId: 'incline-dumbbell-press',
        exerciseName: 'Press Inclinado con Mancuernas',
        muscleGroup: 'pecho',
        sets: [
          { id: 'st5', setNumber: 1, setType: 'normal', weight: 22, reps: 10, completed: true },
          { id: 'st6', setNumber: 2, setType: 'normal', weight: 22, reps: 10, completed: true },
          { id: 'st7', setNumber: 3, setType: 'normal', weight: 22, reps: 9, completed: true },
        ],
      },
      {
        id: 's3',
        exerciseId: 'lateral-raise',
        exerciseName: 'Elevaciones Laterales con Mancuernas',
        muscleGroup: 'hombros',
        sets: [
          { id: 'st8', setNumber: 1, setType: 'normal', weight: 8, reps: 15, completed: true },
          { id: 'st9', setNumber: 2, setType: 'normal', weight: 8, reps: 14, completed: true },
          { id: 'st10', setNumber: 3, setType: 'normal', weight: 8, reps: 12, completed: true },
        ],
      },
      {
        id: 's4',
        exerciseId: 'triceps-pushdown',
        exerciseName: 'Extensión de Tríceps en Polea Alta',
        muscleGroup: 'brazos',
        sets: [
          { id: 'st11', setNumber: 1, setType: 'normal', weight: 22.5, reps: 12, completed: true },
          { id: 'st12', setNumber: 2, setType: 'normal', weight: 22.5, reps: 12, completed: true },
          { id: 'st13', setNumber: 3, setType: 'dropset', weight: 17.5, reps: 15, completed: true },
        ],
      },
    ],
  });

  workouts.push({
    id: 'sample-w4-pull',
    date: getDateStr(26),
    startTime: '18:30',
    endTime: '19:40',
    durationMinutes: 70,
    title: 'Pull - Espalda y Bíceps',
    routineTag: 'Pull',
    exercises: [
      {
        id: 's5',
        exerciseId: 'deadlift',
        exerciseName: 'Peso Muerto Convencional',
        muscleGroup: 'espalda',
        sets: [
          { id: 'st14', setNumber: 1, setType: 'warmup', weight: 60, reps: 8, completed: true },
          { id: 'st15', setNumber: 2, setType: 'normal', weight: 100, reps: 6, completed: true },
          { id: 'st16', setNumber: 3, setType: 'normal', weight: 105, reps: 5, completed: true },
          { id: 'st17', setNumber: 4, setType: 'normal', weight: 105, reps: 5, completed: true },
        ],
      },
      {
        id: 's6',
        exerciseId: 'lat-pulldown',
        exerciseName: 'Jalón al Pecho en Polea Alta',
        muscleGroup: 'espalda',
        sets: [
          { id: 'st18', setNumber: 1, setType: 'normal', weight: 55, reps: 10, completed: true },
          { id: 'st19', setNumber: 2, setType: 'normal', weight: 55, reps: 10, completed: true },
          { id: 'st20', setNumber: 3, setType: 'normal', weight: 55, reps: 9, completed: true },
        ],
      },
      {
        id: 's7',
        exerciseId: 'ez-bar-curl',
        exerciseName: 'Curl de Bíceps con Barra Z',
        muscleGroup: 'brazos',
        sets: [
          { id: 'st21', setNumber: 1, setType: 'normal', weight: 27.5, reps: 10, completed: true },
          { id: 'st22', setNumber: 2, setType: 'normal', weight: 27.5, reps: 10, completed: true },
          { id: 'st23', setNumber: 3, setType: 'normal', weight: 27.5, reps: 8, completed: true },
        ],
      },
    ],
  });

  workouts.push({
    id: 'sample-w4-legs',
    date: getDateStr(24),
    startTime: '17:45',
    endTime: '19:00',
    durationMinutes: 75,
    title: 'Legs - Pierna y Core',
    routineTag: 'Legs',
    exercises: [
      {
        id: 's8',
        exerciseId: 'barbell-squat',
        exerciseName: 'Sentadilla Trasera con Barra (Squat)',
        muscleGroup: 'piernas',
        sets: [
          { id: 'st24', setNumber: 1, setType: 'warmup', weight: 50, reps: 10, completed: true },
          { id: 'st25', setNumber: 2, setType: 'normal', weight: 90, reps: 8, completed: true },
          { id: 'st26', setNumber: 3, setType: 'normal', weight: 90, reps: 8, completed: true },
          { id: 'st27', setNumber: 4, setType: 'normal', weight: 90, reps: 7, completed: true },
        ],
      },
      {
        id: 's9',
        exerciseId: 'romanian-deadlift',
        exerciseName: 'Peso Muerto Rumano con Barra (RDL)',
        muscleGroup: 'piernas',
        sets: [
          { id: 'st28', setNumber: 1, setType: 'normal', weight: 75, reps: 10, completed: true },
          { id: 'st29', setNumber: 2, setType: 'normal', weight: 75, reps: 10, completed: true },
          { id: 'st30', setNumber: 3, setType: 'normal', weight: 75, reps: 9, completed: true },
        ],
      },
      {
        id: 's10',
        exerciseId: 'hanging-leg-raise',
        exerciseName: 'Elevaciones de Piernas Colgado',
        muscleGroup: 'core',
        sets: [
          { id: 'st31', setNumber: 1, setType: 'normal', weight: 0, reps: 12, completed: true },
          { id: 'st32', setNumber: 2, setType: 'normal', weight: 0, reps: 12, completed: true },
        ],
      },
    ],
  });

  // 3 weeks ago (progressive overload kicks in!)
  workouts.push({
    id: 'sample-w3-push',
    date: getDateStr(21),
    startTime: '18:00',
    endTime: '19:15',
    durationMinutes: 75,
    title: 'Push - Pecho y Tríceps',
    routineTag: 'Push',
    exercises: [
      {
        id: 's11',
        exerciseId: 'bench-press',
        exerciseName: 'Press de Banca Plano con Barra',
        muscleGroup: 'pecho',
        sets: [
          { id: 'st33', setNumber: 1, setType: 'warmup', weight: 45, reps: 10, completed: true },
          { id: 'st34', setNumber: 2, setType: 'normal', weight: 72.5, reps: 8, completed: true },
          { id: 'st35', setNumber: 3, setType: 'normal', weight: 72.5, reps: 8, completed: true },
          { id: 'st36', setNumber: 4, setType: 'normal', weight: 72.5, reps: 7, completed: true },
        ],
      },
      {
        id: 's12',
        exerciseId: 'incline-dumbbell-press',
        exerciseName: 'Press Inclinado con Mancuernas',
        muscleGroup: 'pecho',
        sets: [
          { id: 'st37', setNumber: 1, setType: 'normal', weight: 24, reps: 10, completed: true },
          { id: 'st38', setNumber: 2, setType: 'normal', weight: 24, reps: 9, completed: true },
        ],
      },
      {
        id: 's13',
        exerciseId: 'triceps-pushdown',
        exerciseName: 'Extensión de Tríceps en Polea Alta',
        muscleGroup: 'brazos',
        sets: [
          { id: 'st39', setNumber: 1, setType: 'normal', weight: 25, reps: 12, completed: true },
          { id: 'st40', setNumber: 2, setType: 'normal', weight: 25, reps: 11, completed: true },
        ],
      },
    ],
  });

  workouts.push({
    id: 'sample-w3-pull',
    date: getDateStr(19),
    startTime: '18:15',
    endTime: '19:25',
    durationMinutes: 70,
    title: 'Pull - Espalda y Bíceps',
    routineTag: 'Pull',
    exercises: [
      {
        id: 's14',
        exerciseId: 'deadlift',
        exerciseName: 'Peso Muerto Convencional',
        muscleGroup: 'espalda',
        sets: [
          { id: 'st41', setNumber: 1, setType: 'warmup', weight: 60, reps: 8, completed: true },
          { id: 'st42', setNumber: 2, setType: 'normal', weight: 110, reps: 5, completed: true },
          { id: 'st43', setNumber: 3, setType: 'normal', weight: 110, reps: 5, completed: true },
        ],
      },
      {
        id: 's15',
        exerciseId: 'lat-pulldown',
        exerciseName: 'Jalón al Pecho en Polea Alta',
        muscleGroup: 'espalda',
        sets: [
          { id: 'st44', setNumber: 1, setType: 'normal', weight: 57.5, reps: 10, completed: true },
          { id: 'st45', setNumber: 2, setType: 'normal', weight: 57.5, reps: 10, completed: true },
        ],
      },
      {
        id: 's16',
        exerciseId: 'ez-bar-curl',
        exerciseName: 'Curl de Bíceps con Barra Z',
        muscleGroup: 'brazos',
        sets: [
          { id: 'st46', setNumber: 1, setType: 'normal', weight: 30, reps: 10, completed: true },
          { id: 'st47', setNumber: 2, setType: 'normal', weight: 30, reps: 9, completed: true },
        ],
      },
    ],
  });

  workouts.push({
    id: 'sample-w3-legs',
    date: getDateStr(17),
    startTime: '17:30',
    endTime: '18:45',
    durationMinutes: 75,
    title: 'Legs - Pierna Pesada',
    routineTag: 'Legs',
    exercises: [
      {
        id: 's17',
        exerciseId: 'barbell-squat',
        exerciseName: 'Sentadilla Trasera con Barra (Squat)',
        muscleGroup: 'piernas',
        sets: [
          { id: 'st48', setNumber: 1, setType: 'warmup', weight: 60, reps: 8, completed: true },
          { id: 'st49', setNumber: 2, setType: 'normal', weight: 95, reps: 8, completed: true },
          { id: 'st50', setNumber: 3, setType: 'normal', weight: 95, reps: 7, completed: true },
          { id: 'st51', setNumber: 4, setType: 'normal', weight: 95, reps: 6, completed: true },
        ],
      },
      {
        id: 's18',
        exerciseId: 'leg-press',
        exerciseName: 'Prensa de Piernas Inclinada 45°',
        muscleGroup: 'piernas',
        sets: [
          { id: 'st52', setNumber: 1, setType: 'normal', weight: 160, reps: 12, completed: true },
          { id: 'st53', setNumber: 2, setType: 'normal', weight: 170, reps: 10, completed: true },
        ],
      },
    ],
  });

  // 2 weeks ago
  workouts.push({
    id: 'sample-w2-push',
    date: getDateStr(14),
    startTime: '18:00',
    endTime: '19:15',
    durationMinutes: 75,
    title: 'Push - Récords en Banca',
    routineTag: 'Push',
    exercises: [
      {
        id: 's19',
        exerciseId: 'bench-press',
        exerciseName: 'Press de Banca Plano con Barra',
        muscleGroup: 'pecho',
        sets: [
          { id: 'st54', setNumber: 1, setType: 'warmup', weight: 50, reps: 8, completed: true },
          { id: 'st55', setNumber: 2, setType: 'normal', weight: 75, reps: 8, completed: true },
          { id: 'st56', setNumber: 3, setType: 'normal', weight: 75, reps: 8, completed: true },
          { id: 'st57', setNumber: 4, setType: 'normal', weight: 77.5, reps: 6, completed: true, isPersonalRecord: true },
        ],
      },
      {
        id: 's20',
        exerciseId: 'dumbbell-shoulder-press',
        exerciseName: 'Press de Hombros Sentado con Mancuernas',
        muscleGroup: 'hombros',
        sets: [
          { id: 'st58', setNumber: 1, setType: 'normal', weight: 22, reps: 10, completed: true },
          { id: 'st59', setNumber: 2, setType: 'normal', weight: 22, reps: 10, completed: true },
        ],
      },
      {
        id: 's21',
        exerciseId: 'triceps-pushdown',
        exerciseName: 'Extensión de Tríceps en Polea Alta',
        muscleGroup: 'brazos',
        sets: [
          { id: 'st60', setNumber: 1, setType: 'normal', weight: 27.5, reps: 10, completed: true },
          { id: 'st61', setNumber: 2, setType: 'failure', weight: 27.5, reps: 9, completed: true },
        ],
      },
    ],
  });

  workouts.push({
    id: 'sample-w2-pull',
    date: getDateStr(12),
    startTime: '18:30',
    endTime: '19:40',
    durationMinutes: 70,
    title: 'Pull - Progresión de Espalda',
    routineTag: 'Pull',
    exercises: [
      {
        id: 's22',
        exerciseId: 'deadlift',
        exerciseName: 'Peso Muerto Convencional',
        muscleGroup: 'espalda',
        sets: [
          { id: 'st62', setNumber: 1, setType: 'warmup', weight: 70, reps: 6, completed: true },
          { id: 'st63', setNumber: 2, setType: 'normal', weight: 115, reps: 5, completed: true },
          { id: 'st64', setNumber: 3, setType: 'normal', weight: 120, reps: 4, completed: true, isPersonalRecord: true },
        ],
      },
      {
        id: 's23',
        exerciseId: 'barbell-row',
        exerciseName: 'Remo con Barra (Pendlay o 45°)',
        muscleGroup: 'espalda',
        sets: [
          { id: 'st65', setNumber: 1, setType: 'normal', weight: 65, reps: 8, completed: true },
          { id: 'st66', setNumber: 2, setType: 'normal', weight: 65, reps: 8, completed: true },
        ],
      },
    ],
  });

  workouts.push({
    id: 'sample-w2-legs',
    date: getDateStr(10),
    startTime: '18:00',
    endTime: '19:15',
    durationMinutes: 75,
    title: 'Legs - Sentadilla Sólida',
    routineTag: 'Legs',
    exercises: [
      {
        id: 's24',
        exerciseId: 'barbell-squat',
        exerciseName: 'Sentadilla Trasera con Barra (Squat)',
        muscleGroup: 'piernas',
        sets: [
          { id: 'st67', setNumber: 1, setType: 'warmup', weight: 60, reps: 8, completed: true },
          { id: 'st68', setNumber: 2, setType: 'normal', weight: 100, reps: 6, completed: true, isPersonalRecord: true },
          { id: 'st69', setNumber: 3, setType: 'normal', weight: 100, reps: 6, completed: true },
          { id: 'st70', setNumber: 4, setType: 'normal', weight: 100, reps: 5, completed: true },
        ],
      },
      {
        id: 's25',
        exerciseId: 'romanian-deadlift',
        exerciseName: 'Peso Muerto Rumano con Barra (RDL)',
        muscleGroup: 'piernas',
        sets: [
          { id: 'st71', setNumber: 1, setType: 'normal', weight: 80, reps: 8, completed: true },
          { id: 'st72', setNumber: 2, setType: 'normal', weight: 80, reps: 8, completed: true },
        ],
      },
    ],
  });

  // 1 week ago (last week)
  workouts.push({
    id: 'sample-w1-push',
    date: getDateStr(7),
    startTime: '18:00',
    endTime: '19:20',
    durationMinutes: 80,
    title: 'Push - Sobrecarga Progresiva',
    routineTag: 'Push',
    exercises: [
      {
        id: 's26',
        exerciseId: 'bench-press',
        exerciseName: 'Press de Banca Plano con Barra',
        muscleGroup: 'pecho',
        sets: [
          { id: 'st73', setNumber: 1, setType: 'warmup', weight: 50, reps: 8, completed: true },
          { id: 'st74', setNumber: 2, setType: 'normal', weight: 77.5, reps: 8, completed: true },
          { id: 'st75', setNumber: 3, setType: 'normal', weight: 80, reps: 6, completed: true, isPersonalRecord: true },
          { id: 'st76', setNumber: 4, setType: 'failure', weight: 80, reps: 5, completed: true },
        ],
      },
      {
        id: 's27',
        exerciseId: 'incline-dumbbell-press',
        exerciseName: 'Press Inclinado con Mancuernas',
        muscleGroup: 'pecho',
        sets: [
          { id: 'st77', setNumber: 1, setType: 'normal', weight: 26, reps: 8, completed: true, isPersonalRecord: true },
          { id: 'st78', setNumber: 2, setType: 'normal', weight: 26, reps: 8, completed: true },
        ],
      },
      {
        id: 's28',
        exerciseId: 'triceps-pushdown',
        exerciseName: 'Extensión de Tríceps en Polea Alta',
        muscleGroup: 'brazos',
        sets: [
          { id: 'st79', setNumber: 1, setType: 'normal', weight: 30, reps: 10, completed: true, isPersonalRecord: true },
          { id: 'st80', setNumber: 2, setType: 'normal', weight: 30, reps: 9, completed: true },
        ],
      },
    ],
  });

  workouts.push({
    id: 'sample-w1-pull',
    date: getDateStr(5),
    startTime: '18:15',
    endTime: '19:30',
    durationMinutes: 75,
    title: 'Pull - Nueva Marca en Peso Muerto',
    routineTag: 'Pull',
    exercises: [
      {
        id: 's29',
        exerciseId: 'deadlift',
        exerciseName: 'Peso Muerto Convencional',
        muscleGroup: 'espalda',
        sets: [
          { id: 'st81', setNumber: 1, setType: 'warmup', weight: 70, reps: 6, completed: true },
          { id: 'st82', setNumber: 2, setType: 'normal', weight: 115, reps: 5, completed: true },
          { id: 'st83', setNumber: 3, setType: 'normal', weight: 125, reps: 4, completed: true, isPersonalRecord: true },
        ],
      },
      {
        id: 's30',
        exerciseId: 'pullups',
        exerciseName: 'Dominadas Pronas / Pull-ups',
        muscleGroup: 'espalda',
        sets: [
          { id: 'st84', setNumber: 1, setType: 'normal', weight: 0, reps: 9, completed: true },
          { id: 'st85', setNumber: 2, setType: 'normal', weight: 0, reps: 8, completed: true },
          { id: 'st86', setNumber: 3, setType: 'failure', weight: 0, reps: 7, completed: true },
        ],
      },
    ],
  });

  workouts.push({
    id: 'sample-w1-legs',
    date: getDateStr(3),
    startTime: '17:45',
    endTime: '19:05',
    durationMinutes: 80,
    title: 'Legs - Sentadillas y Prensa',
    routineTag: 'Legs',
    exercises: [
      {
        id: 's31',
        exerciseId: 'barbell-squat',
        exerciseName: 'Sentadilla Trasera con Barra (Squat)',
        muscleGroup: 'piernas',
        sets: [
          { id: 'st87', setNumber: 1, setType: 'warmup', weight: 60, reps: 8, completed: true },
          { id: 'st88', setNumber: 2, setType: 'normal', weight: 102.5, reps: 6, completed: true, isPersonalRecord: true },
          { id: 'st89', setNumber: 3, setType: 'normal', weight: 102.5, reps: 5, completed: true },
        ],
      },
      {
        id: 's32',
        exerciseId: 'leg-press',
        exerciseName: 'Prensa de Piernas Inclinada 45°',
        muscleGroup: 'piernas',
        sets: [
          { id: 'st90', setNumber: 1, setType: 'normal', weight: 180, reps: 10, completed: true, isPersonalRecord: true },
          { id: 'st91', setNumber: 2, setType: 'normal', weight: 180, reps: 10, completed: true },
        ],
      },
    ],
  });

  // Current week (e.g., yesterday or 1 day ago)
  workouts.push({
    id: 'sample-w0-push',
    date: getDateStr(1),
    startTime: '18:00',
    endTime: '19:15',
    durationMinutes: 75,
    title: 'Push - Sesión Reciente',
    routineTag: 'Push',
    exercises: [
      {
        id: 's33',
        exerciseId: 'bench-press',
        exerciseName: 'Press de Banca Plano con Barra',
        muscleGroup: 'pecho',
        sets: [
          { id: 'st92', setNumber: 1, setType: 'warmup', weight: 50, reps: 8, completed: true },
          { id: 'st93', setNumber: 2, setType: 'normal', weight: 80, reps: 7, completed: true },
          { id: 'st94', setNumber: 3, setType: 'normal', weight: 82.5, reps: 5, completed: true, isPersonalRecord: true },
          { id: 'st95', setNumber: 4, setType: 'normal', weight: 82.5, reps: 4, completed: true },
        ],
      },
      {
        id: 's34',
        exerciseId: 'overhead-press',
        exerciseName: 'Press Militar de Pie con Barra (OHP)',
        muscleGroup: 'hombros',
        sets: [
          { id: 'st96', setNumber: 1, setType: 'normal', weight: 45, reps: 8, completed: true },
          { id: 'st97', setNumber: 2, setType: 'normal', weight: 45, reps: 7, completed: true },
        ],
      },
      {
        id: 's35',
        exerciseId: 'dips',
        exerciseName: 'Fondos en Paralelas (Dips)',
        muscleGroup: 'pecho',
        sets: [
          { id: 'st98', setNumber: 1, setType: 'normal', weight: 0, reps: 12, completed: true },
          { id: 'st99', setNumber: 2, setType: 'normal', weight: 10, reps: 8, completed: true, isPersonalRecord: true },
        ],
      },
    ],
  });

  return workouts;
}
