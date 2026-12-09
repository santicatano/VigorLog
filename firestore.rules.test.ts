/**
 * Security Rules Specification Verification Suite (Dirty Dozen Payloads)
 *
 * Documents all 12 adversarial payloads that firestore.rules MUST reject with PERMISSION_DENIED.
 * Intended for execution with @firebase/rules-unit-testing against the Firestore Emulator.
 */

export interface DirtyDozenTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; emailVerified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated read on private workout',
    operation: 'get',
    path: '/users/alice/workouts/session-1',
    auth: null,
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified email creating user profile',
    operation: 'create',
    path: '/users/alice',
    auth: { uid: 'alice', emailVerified: false },
    payload: {
      uid: 'alice',
      weightUnit: 'kg',
      defaultRestSeconds: 90,
      soundEnabled: true,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-tenant read of another user workouts',
    operation: 'list',
    path: '/users/alice/workouts',
    auth: { uid: 'bob', emailVerified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Identity spoofing in workout userId field',
    operation: 'create',
    path: '/users/alice/workouts/session-2',
    auth: { uid: 'alice', emailVerified: true },
    payload: {
      id: 'session-2',
      userId: 'bob',
      date: '2026-12-09',
      startTime: '18:00',
      title: 'Push Day',
      exercises: [],
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Orphaned subcollection write without parent user doc',
    operation: 'create',
    path: '/users/ghostUser/workouts/session-3',
    auth: { uid: 'ghostUser', emailVerified: true },
    payload: {
      id: 'session-3',
      userId: 'ghostUser',
      date: '2026-12-09',
      startTime: '18:00',
      title: 'Orphan Workout',
      exercises: [],
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow field injection (isAdmin) on profile update',
    operation: 'update',
    path: '/users/alice',
    auth: { uid: 'alice', emailVerified: true },
    payload: {
      weightUnit: 'lb',
      isAdmin: true,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Immutable createdAt / userId tampering on workout update',
    operation: 'update',
    path: '/users/alice/workouts/session-1',
    auth: { uid: 'alice', emailVerified: true },
    payload: {
      userId: 'bob',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client-forged timestamp instead of serverTimestamp',
    operation: 'create',
    path: '/users/alice/exercises/custom-1',
    auth: { uid: 'alice', emailVerified: true },
    payload: {
      id: 'custom-1',
      userId: 'alice',
      name: 'Press Alterno',
      muscleGroup: 'pecho',
      equipment: 'mancuerna',
      defaultRestSeconds: 90,
      isCustom: true,
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'ID poisoning with invalid characters or excessive length',
    operation: 'create',
    path: '/users/alice/workouts/invalid$id..injection',
    auth: { uid: 'alice', emailVerified: true },
    payload: {
      id: 'invalid$id..injection',
      userId: 'alice',
      date: '2026-12-09',
      startTime: '18:00',
      title: 'Bad ID',
      exercises: [],
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Value poisoning with out-of-range rest seconds or invalid enum',
    operation: 'update',
    path: '/users/alice',
    auth: { uid: 'alice', emailVerified: true },
    payload: {
      weightUnit: 'stones',
      defaultRestSeconds: 999999,
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Array type poisoning and oversized exercises array',
    operation: 'create',
    path: '/users/alice/workouts/session-4',
    auth: { uid: 'alice', emailVerified: true },
    payload: {
      id: 'session-4',
      userId: 'alice',
      date: '2026-12-09',
      startTime: '18:00',
      title: 'Poisoned Array',
      exercises: ['not-a-map'],
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Blanket enumeration of root users collection',
    operation: 'list',
    path: '/users',
    auth: { uid: 'alice', emailVerified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
];
