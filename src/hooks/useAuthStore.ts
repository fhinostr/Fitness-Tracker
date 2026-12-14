import { useCallback, useEffect, useState } from 'react';
import {
  AuthStoreState,
  ProtocolId,
  ProtocolTrack,
  UserAccount,
} from '../types/workout';

const AUTH_STORAGE_KEY = 'bench275_auth_accounts_v1';
export const LEGACY_STORAGE_KEY = 'bench275_workout_tracker_v1';

export function getAccountStorageKey(accountId: string): string {
  return `bench275_workout_tracker_user_${accountId}_v1`;
}

export function hashPin(pin: string): string {
  const clean = pin.trim();
  if (!clean) return '';
  let hash = 2166136261;
  for (let i = 0; i < clean.length; i++) {
    hash ^= clean.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `pin_${(hash >>> 0).toString(16)}`;
}

const DEFAULT_PRIMARY_ACCOUNT: UserAccount = {
  id: 'flavio',
  name: 'Flavio',
  username: 'flavio',
  defaultProtocolId: 'bench_275',
  defaultTrack: 'strength',
  createdAt: '2026-12-07T12:00:00.000Z',
};

function loadInitialAuthState(): AuthStoreState {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      // Migrate legacy Flavio data if present
      const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy && !localStorage.getItem(getAccountStorageKey('flavio'))) {
        localStorage.setItem(getAccountStorageKey('flavio'), legacy);
      }
      return {
        accounts: [DEFAULT_PRIMARY_ACCOUNT],
        activeAccountId: 'flavio',
      };
    }
    const parsed = JSON.parse(raw) as Partial<AuthStoreState>;
    const accounts =
      Array.isArray(parsed.accounts) && parsed.accounts.length > 0
        ? parsed.accounts
        : [DEFAULT_PRIMARY_ACCOUNT];
    const activeValid =
      parsed.activeAccountId &&
      accounts.some((a) => a.id === parsed.activeAccountId)
        ? parsed.activeAccountId
        : null;
    return {
      accounts,
      activeAccountId: activeValid,
    };
  } catch {
    return {
      accounts: [DEFAULT_PRIMARY_ACCOUNT],
      activeAccountId: 'flavio',
    };
  }
}

export function useAuthStore() {
  const [auth, setAuth] = useState<AuthStoreState>(loadInitialAuthState);

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
    } catch {
      // Ignore quota errors
    }
  }, [auth]);

  const activeAccount =
    auth.accounts.find((a) => a.id === auth.activeAccountId) ?? null;

  const loginToAccount = useCallback(
    (
      accountId: string,
      pinAttempt?: string
    ): { ok: boolean; error?: string } => {
      const target = auth.accounts.find((a) => a.id === accountId);
      if (!target) return { ok: false, error: 'Account not found.' };
      if (target.pinHash) {
        if (!pinAttempt || hashPin(pinAttempt) !== target.pinHash) {
          return { ok: false, error: 'Incorrect PIN.' };
        }
      }
      setAuth((prev) => ({ ...prev, activeAccountId: target.id }));
      return { ok: true };
    },
    [auth.accounts]
  );

  const loginWithUsername = useCallback(
    (
      usernameInput: string,
      pinAttempt?: string
    ): { ok: boolean; error?: string } => {
      const clean = usernameInput.trim().toLowerCase();
      const target = auth.accounts.find(
        (a) => a.username.toLowerCase() === clean
      );
      if (!target) {
        return {
          ok: false,
          error: `No account found for "@${clean}".`,
        };
      }
      return loginToAccount(target.id, pinAttempt);
    },
    [auth.accounts, loginToAccount]
  );

  const createAccount = useCallback(
    (opts: {
      name: string;
      username: string;
      pin?: string;
      defaultProtocolId: ProtocolId;
      defaultTrack: ProtocolTrack;
    }): { ok: boolean; error?: string; account?: UserAccount } => {
      const name = opts.name.trim();
      const username = opts.username
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_.-]/g, '');

      if (!name) return { ok: false, error: 'Please enter your name.' };
      if (!username) {
        return { ok: false, error: 'Please enter a valid username.' };
      }
      if (auth.accounts.some((a) => a.username.toLowerCase() === username)) {
        return {
          ok: false,
          error: `Username "@${username}" is already taken.`,
        };
      }

      const id = `u_${Date.now().toString(36)}_${Math.random()
        .toString(36)
        .slice(2, 6)}`;
      const newAccount: UserAccount = {
        id,
        name,
        username,
        pinHash: opts.pin && opts.pin.trim() ? hashPin(opts.pin) : undefined,
        defaultProtocolId: opts.defaultProtocolId,
        defaultTrack: opts.defaultTrack,
        createdAt: new Date().toISOString(),
      };

      setAuth((prev) => ({
        accounts: [...prev.accounts, newAccount],
        activeAccountId: newAccount.id,
      }));
      return { ok: true, account: newAccount };
    },
    [auth.accounts]
  );

  const logout = useCallback(() => {
    setAuth((prev) => ({ ...prev, activeAccountId: null }));
  }, []);

  const deleteAccount = useCallback((accountId: string) => {
    setAuth((prev) => {
      if (prev.accounts.length <= 1) return prev;
      const remaining = prev.accounts.filter((a) => a.id !== accountId);
      try {
        localStorage.removeItem(getAccountStorageKey(accountId));
      } catch {
        // ignore
      }
      return {
        accounts: remaining,
        activeAccountId:
          prev.activeAccountId === accountId ? null : prev.activeAccountId,
      };
    });
  }, []);

  return {
    accounts: auth.accounts,
    activeAccount,
    loginToAccount,
    loginWithUsername,
    createAccount,
    logout,
    deleteAccount,
  };
}
