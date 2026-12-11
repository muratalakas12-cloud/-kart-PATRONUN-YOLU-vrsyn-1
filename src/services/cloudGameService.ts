import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getNetWorth } from '../engine/gameEngine';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { GameState } from '../types/game';
import { hydrateGameState } from '../utils/storage';

const SAVE_SLOT_ID = 'current';
const MAX_DISPLAY_NAME_LEN = 60;
const MAX_PROFILE_DISPLAY_NAME_LEN = 100;
const MAX_EMAIL_LEN = 254;
const MAX_PHOTO_URL_LEN = 500;

export interface LeaderboardRow {
  uid: string;
  displayName: string;
  netWorth: number;
  day: number;
  ownsApartment: boolean;
  totalEnvelopesOpened: number;
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        clean[k] = stripUndefined(v);
      }
    }
    return clean as T;
  }
  return value;
}

function clampString(val: string | null | undefined, fallback: string, maxLen: number): string {
  const trimmed = (val ?? '').trim();
  const safe = trimmed.length > 0 ? trimmed : fallback;
  return safe.slice(0, maxLen);
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const email = clampString(user.email, `${user.uid}@user.local`, MAX_EMAIL_LEN);
  const displayName = clampString(
    user.displayName || email.split('@')[0],
    'Oyuncu',
    MAX_PROFILE_DISPLAY_NAME_LEN
  );
  const photoURL = user.photoURL ? user.photoURL.slice(0, MAX_PHOTO_URL_LEN) : undefined;

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!snap.exists()) {
    const payload: Record<string, unknown> = {
      uid: user.uid,
      email,
      displayName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (photoURL) {
      payload.photoURL = photoURL;
    }
    try {
      await setDoc(ref, payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
    return;
  }

  const existingData = snap.data();
  const needsUpdate =
    existingData.email !== email ||
    existingData.displayName !== displayName ||
    (photoURL ?? undefined) !== (existingData.photoURL ?? undefined);

  if (needsUpdate) {
    const updatePayload: Record<string, unknown> = {
      email,
      displayName,
      updatedAt: serverTimestamp(),
    };
    if (photoURL) {
      updatePayload.photoURL = photoURL;
    }
    try {
      await updateDoc(ref, updatePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export async function loadCloudGameSave(
  uid: string
): Promise<{ state: GameState | null; exists: boolean }> {
  const path = `users/${uid}/saves/${SAVE_SLOT_ID}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'saves', SAVE_SLOT_ID));
    if (!snap.exists()) {
      return { state: null, exists: false };
    }
    const data = snap.data();
    const hydrated = hydrateGameState(data);
    return { state: hydrated, exists: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

function buildSavePayloadFields(uid: string, state: GameState) {
  const safePhase =
    state.phase === 'TITLE_MENU' ? 'PLAYING' : state.phase;
  const safeDay = Math.max(1, Math.min(10000, Math.trunc(state.day)));
  const safeEnvelopesToday = Math.max(0, Math.min(10, Math.trunc(state.envelopesOpenedToday)));
  const safeDebts = stripUndefined(state.debts.slice(0, 100));
  const safeEnvelopes = stripUndefined(state.currentEnvelopes.slice(0, 10));
  const safeExpenseHistory = stripUndefined(state.expenseHistory.slice(-90));
  const safeRecentLogs = stripUndefined(state.recentLogs.slice(0, 30));
  const safeStats = stripUndefined({
    ...state.stats,
    totalEnvelopesOpened: Math.max(0, Math.trunc(state.stats.totalEnvelopesOpened)),
    history: state.stats.history.slice(-90),
    apartmentMode: state.apartmentMode,
    lastRentHikeDay: Math.max(0, Math.trunc(state.lastRentHikeDay ?? 0)),
    energy: Math.max(0, Math.trunc(state.energy ?? 20)),
    energyLastUpdatedAt: Math.max(0, Math.trunc(state.energyLastUpdatedAt ?? Date.now())),
    bankInterestLastUpdatedAt: Math.max(
      0,
      Math.trunc(state.bankInterestLastUpdatedAt ?? Date.now())
    ),
    creditScore: Math.max(0, Math.min(100, Math.trunc(state.creditScore ?? 70))),
    marketCondition: state.marketCondition ?? 'NORMAL',
    propertyTier: Math.max(0, Math.trunc(state.propertyTier ?? 0)),
    livingPropertyTier: Math.max(
      0,
      Math.trunc(state.livingPropertyTier ?? (state.apartmentMode === 'live_in' ? 1 : 0))
    ),
    venture: state.venture ? stripUndefined(state.venture) : null,
    ventureOfferStatus: state.ventureOfferStatus ?? (state.venture ? 'accepted' : 'none'),
    mysteryFund: state.mysteryFund ? stripUndefined(state.mysteryFund) : null,
    divorceEvent: state.divorceEvent ? stripUndefined(state.divorceEvent) : null,
    collapsedVentureSummary: state.collapsedVentureSummary
      ? stripUndefined(state.collapsedVentureSummary)
      : null,
    finalBankruptcy: state.finalBankruptcy ? stripUndefined(state.finalBankruptcy) : null,
    turkey: state.turkey ? stripUndefined(state.turkey) : null,
    lastGiftClaimedLevel: Math.max(
      1,
      Math.min(1000, Math.trunc(state.stats?.lastGiftClaimedLevel ?? state.level ?? 1))
    ),
    unclaimedQuestArchive: stripUndefined(
      (state.stats?.unclaimedQuestArchive ?? []).slice(0, 30)
    ),
  });

  const safeDailyTasks = stripUndefined((state.dailyTasks ?? []).slice(0, 10));
  const safeSpouses = stripUndefined((state.spouses ?? []).slice(0, 4));
  const netWorth = getNetWorth(state);

  return {
    ownerId: uid,
    saveId: SAVE_SLOT_ID,
    phase: safePhase,
    playerName: clampString(state.playerName, 'Oyuncu', MAX_DISPLAY_NAME_LEN),
    playerGender: state.playerGender === 'female' ? 'female' : 'male',
    freePlayMode: Boolean(state.freePlayMode),
    day: safeDay,
    envelopesOpenedToday: safeEnvelopesToday,
    cash: Math.max(0, Number(state.cash) || 0),
    bankBalance: Math.max(0, Number(state.bankBalance) || 0),
    bankInterestRate: Math.max(0, Math.min(1, Number(state.bankInterestRate) || 0.02)),
    rentMultiplier: Math.max(1, Math.min(10, Number(state.rentMultiplier) || 1)),
    ownsApartment: Boolean(state.ownsApartment),
    apartmentAwardedDay:
      typeof state.apartmentAwardedDay === 'number' && state.apartmentAwardedDay >= 1
        ? Math.trunc(state.apartmentAwardedDay)
        : null,
    xp: Math.max(0, Math.min(1000000, Math.trunc(state.xp ?? 0))),
    level: Math.max(1, Math.min(1000, Math.trunc(state.level ?? 1))),
    lastGiftClaimedDay: Math.max(0, Math.min(10000, Math.trunc(state.lastGiftClaimedDay ?? 0))),
    dailyTasks: safeDailyTasks,
    spouses: safeSpouses,
    pendingSpouseEvent: state.pendingSpouseEvent
      ? stripUndefined(state.pendingSpouseEvent)
      : null,
    netWorth,
    debts: safeDebts,
    currentEnvelopes: safeEnvelopes,
    lastOpenedEnvelope: state.lastOpenedEnvelope ? stripUndefined(state.lastOpenedEnvelope) : null,
    pendingDaySummary: state.pendingDaySummary ? stripUndefined(state.pendingDaySummary) : null,
    dayStartSnapshot: stripUndefined(state.dayStartSnapshot),
    todayCounts: stripUndefined(state.todayCounts),
    stats: safeStats,
    expenseHistory: safeExpenseHistory,
    recentLogs: safeRecentLogs,
    lastDailyBankInterest: Math.max(0, Number(state.lastDailyBankInterest) || 0),
  };
}

export async function saveCloudGameState(
  user: User,
  state: GameState,
  knownSaveExists: boolean
): Promise<boolean> {
  if (state.phase === 'TITLE_MENU') return knownSaveExists;

  await ensureUserProfile(user);

  const savePath = `users/${user.uid}/saves/${SAVE_SLOT_ID}`;
  const saveRef = doc(db, 'users', user.uid, 'saves', SAVE_SLOT_ID);
  const fields = buildSavePayloadFields(user.uid, state);

  let saveExists = knownSaveExists;
  if (!saveExists) {
    try {
      const existingSnap = await getDoc(saveRef);
      saveExists = existingSnap.exists();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, savePath);
    }
  }

  if (!saveExists) {
    try {
      await setDoc(saveRef, {
        ...fields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      saveExists = true;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, savePath);
    }
  } else {
    const { ownerId: _ownerId, saveId: _saveId, ...updatableFields } = fields;
    try {
      await updateDoc(saveRef, {
        ...updatableFields,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, savePath);
    }
  }

  await syncLeaderboardEntry(user, state, fields.netWorth);
  return saveExists;
}

async function syncLeaderboardEntry(
  user: User,
  state: GameState,
  netWorth: number
): Promise<void> {
  const lbPath = `leaderboard/${user.uid}`;
  const lbRef = doc(db, 'leaderboard', user.uid);
  const displayName = clampString(
    user.displayName || user.email?.split('@')[0],
    'Oyuncu',
    MAX_DISPLAY_NAME_LEN
  );
  const day = Math.max(1, Math.min(10000, Math.trunc(state.day)));
  const totalEnvelopesOpened = Math.max(
    0,
    Math.min(100000, Math.trunc(state.stats.totalEnvelopesOpened))
  );

  let lbExists = false;
  try {
    const snap = await getDoc(lbRef);
    lbExists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, lbPath);
  }

  if (!lbExists) {
    try {
      await setDoc(lbRef, {
        uid: user.uid,
        displayName,
        netWorth,
        day,
        ownsApartment: Boolean(state.ownsApartment),
        totalEnvelopesOpened,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, lbPath);
    }
  } else {
    try {
      await updateDoc(lbRef, {
        displayName,
        netWorth,
        day,
        ownsApartment: Boolean(state.ownsApartment),
        totalEnvelopesOpened,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, lbPath);
    }
  }
}

export async function fetchLeaderboard(maxRows = 15): Promise<LeaderboardRow[]> {
  const path = 'leaderboard';
  const safeLimit = Math.max(1, Math.min(20, Math.trunc(maxRows)));
  try {
    const q = query(
      collection(db, 'leaderboard'),
      where('netWorth', '>=', -100000000),
      orderBy('netWorth', 'desc'),
      limit(safeLimit)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid ?? d.id),
        displayName: String(data.displayName ?? 'Oyuncu'),
        netWorth: Number(data.netWorth ?? 0),
        day: Number(data.day ?? 1),
        ownsApartment: Boolean(data.ownsApartment),
        totalEnvelopesOpened: Number(data.totalEnvelopesOpened ?? 0),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
