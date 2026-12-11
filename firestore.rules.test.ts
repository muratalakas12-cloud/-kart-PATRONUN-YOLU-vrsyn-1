export interface AdversarialTestCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  authUid: string | null;
  emailVerified: boolean;
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const DIRTY_DOZEN_TESTS: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated user profile read',
    path: '/users/uid1',
    operation: 'get',
    authUid: null,
    emailVerified: false,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isOwner(userId) -> isSignedIn()',
  },
  {
    id: 2,
    name: 'Cross-user PII profile read',
    path: '/users/uid2',
    operation: 'get',
    authUid: 'uid1',
    emailVerified: true,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'request.auth.uid == userId',
  },
  {
    id: 3,
    name: 'Users collection list enumeration',
    path: '/users',
    operation: 'list',
    authUid: 'uid1',
    emailVerified: true,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'allow list: if false',
  },
  {
    id: 4,
    name: 'Shadow admin field injection on profile create',
    path: '/users/uid1',
    operation: 'create',
    authUid: 'uid1',
    emailVerified: true,
    payload: {
      uid: 'uid1',
      email: 'user@example.com',
      displayName: 'Oyuncu',
      isAdmin: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'data.keys().hasOnly([...])',
  },
  {
    id: 5,
    name: 'Unverified email spoofing write',
    path: '/users/uid1',
    operation: 'create',
    authUid: 'uid1',
    emailVerified: false,
    payload: {
      uid: 'uid1',
      email: 'spoof@example.com',
      displayName: 'Spoof',
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'request.auth.token.email_verified == true',
  },
  {
    id: 6,
    name: 'Impersonation ownerId on GameSave create',
    path: '/users/uid1/saves/current',
    operation: 'create',
    authUid: 'uid1',
    emailVerified: true,
    payload: {
      ownerId: 'uid2',
      saveId: 'current',
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'data.ownerId == request.auth.uid',
  },
  {
    id: 7,
    name: 'Orphaned save create without parent user doc',
    path: '/users/uid1/saves/current',
    operation: 'create',
    authUid: 'uid1',
    emailVerified: true,
    payload: {
      ownerId: 'uid1',
      saveId: 'current',
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'exists(/databases/$(database)/documents/users/$(userId))',
  },
  {
    id: 8,
    name: 'Path variable ID poisoning on saveId',
    path: '/users/uid1/saves/bad$id!',
    operation: 'create',
    authUid: 'uid1',
    emailVerified: true,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isValidId(saveId)',
  },
  {
    id: 9,
    name: 'Oversized debts array resource exhaustion',
    path: '/users/uid1/saves/current',
    operation: 'update',
    authUid: 'uid1',
    emailVerified: true,
    payload: {
      debtsCount: 150,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'data.debts.size() <= 100',
  },
  {
    id: 10,
    name: 'Client-forged createdAt timestamp',
    path: '/users/uid1/saves/current',
    operation: 'create',
    authUid: 'uid1',
    emailVerified: true,
    payload: {
      createdAt: '2020-01-01T00:00:00Z',
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().createdAt == request.time',
  },
  {
    id: 11,
    name: 'Invalid phase state injection',
    path: '/users/uid1/saves/current',
    operation: 'update',
    authUid: 'uid1',
    emailVerified: true,
    payload: {
      phase: 'HACKED',
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: "data.phase in ['PLAYING', 'DAY_SUMMARY', 'VICTORY', 'GAME_OVER']",
  },
  {
    id: 12,
    name: 'Cross-user leaderboard score tamper',
    path: '/leaderboard/uid2',
    operation: 'update',
    authUid: 'uid1',
    emailVerified: true,
    payload: {
      netWorth: 99999999,
    },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedBy: 'isOwner(userId)',
  },
];

export function verifyDirtyDozenSpecification(): boolean {
  return (
    DIRTY_DOZEN_TESTS.length === 12 &&
    DIRTY_DOZEN_TESTS.every((tc) => tc.expectedOutcome === 'PERMISSION_DENIED')
  );
}
