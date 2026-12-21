import React, { useState } from 'react';
import { getAccountStorageKey } from '../hooks/useAuthStore';
import { PROTOCOL_OPTIONS } from '../data/protocolsLibrary';
import { ProtocolId, ProtocolTrack, UserAccount } from '../types/workout';

interface AccountModalProps {
  isOpen: boolean;
  isGateMode: boolean; // true when activeAccount === null (forced login screen)
  accounts: UserAccount[];
  activeAccount: UserAccount | null;
  onClose: () => void;
  onLoginAccount: (accountId: string, pinAttempt?: string) => { ok: boolean; error?: string };
  onLoginUsername: (username: string, pinAttempt?: string) => { ok: boolean; error?: string };
  onCreateAccount: (opts: {
    name: string;
    username: string;
    pin?: string;
    defaultProtocolId: ProtocolId;
    defaultTrack: ProtocolTrack;
  }) => { ok: boolean; error?: string; account?: UserAccount };
  onLogout: () => void;
  onDeleteAccount: (accountId: string) => void;
}

type AuthTab = 'switch' | 'signin' | 'create';

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  isGateMode,
  accounts,
  activeAccount,
  onClose,
  onLoginAccount,
  onLoginUsername,
  onCreateAccount,
  onLogout,
  onDeleteAccount,
}) => {
  const [tab, setTab] = useState<AuthTab>('switch');
  const [selectedPinAccountId, setSelectedPinAccountId] = useState<string | null>(null);
  const [switchPin, setSwitchPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sign-in by username form
  const [signInUsername, setSignInUsername] = useState('');
  const [signInPin, setSignInPin] = useState('');

  // Create account form
  const [newName, setNewName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPin, setNewPin] = useState('');
  const [newProtocolId, setNewProtocolId] = useState<ProtocolId>('bench_275');
  const [newTrack, setNewTrack] = useState<ProtocolTrack>('strength');

  if (!isOpen && !isGateMode) return null;

  const selectedProtocolOption = PROTOCOL_OPTIONS.find((p) => p.id === newProtocolId);
  const showTrackPicker = Boolean(selectedProtocolOption && !selectedProtocolOption.usesBenchWeeks);

  const resetMessages = () => {
    setErrorMsg(null);
  };

  const handleSelectAccountCard = (acct: UserAccount) => {
    resetMessages();
    if (activeAccount?.id === acct.id) {
      if (!isGateMode) onClose();
      return;
    }
    if (acct.pinHash) {
      setSelectedPinAccountId(acct.id);
      setSwitchPin('');
      return;
    }
    const res = onLoginAccount(acct.id);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Could not sign in.');
    } else {
      setSelectedPinAccountId(null);
      if (!isGateMode) onClose();
    }
  };

  const handleSubmitSwitchPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPinAccountId) return;
    const res = onLoginAccount(selectedPinAccountId, switchPin);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Incorrect PIN.');
      return;
    }
    setSelectedPinAccountId(null);
    setSwitchPin('');
    setErrorMsg(null);
    if (!isGateMode) onClose();
  };

  const handleSubmitSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    const res = onLoginUsername(signInUsername, signInPin || undefined);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Sign in failed.');
      return;
    }
    setSignInUsername('');
    setSignInPin('');
    if (!isGateMode) onClose();
  };

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    const trimmedPin = newPin.trim();
    if (trimmedPin && !/^\d{4}$/.test(trimmedPin)) {
      setErrorMsg('PIN must be 4 digits (or leave blank for no PIN).');
      return;
    }
    const res = onCreateAccount({
      name: newName,
      username: newUsername,
      pin: trimmedPin || undefined,
      defaultProtocolId: newProtocolId,
      defaultTrack: newTrack,
    });
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Could not create account.');
      return;
    }
    setNewName('');
    setNewUsername('');
    setNewPin('');
    if (!isGateMode) onClose();
  };

  const getProtocolLabel = (id: ProtocolId) =>
    PROTOCOL_OPTIONS.find((p) => p.id === id)?.shortName ?? id;

  return (
    <div
      className={isGateMode ? 'modal-backdrop account-gate-backdrop' : 'modal-backdrop'}
      onClick={isGateMode ? undefined : onClose}
    >
      <div className="modal-card account-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>{isGateMode ? 'Sign In to Train' : 'Athlete Accounts'}</h3>
            <p className="account-modal-subtitle">
              {activeAccount
                ? `Signed in as ${activeAccount.name} (@${activeAccount.username})`
                : 'Choose a profile or create your own personalized plan'}
            </p>
          </div>
          {!isGateMode && (
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
              ✕
            </button>
          )}
        </div>

        <div className="account-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'switch'}
            className={`account-tab-btn ${tab === 'switch' ? 'active' : ''}`}
            onClick={() => {
              setTab('switch');
              setSelectedPinAccountId(null);
              resetMessages();
            }}
          >
            Profiles ({accounts.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'signin'}
            className={`account-tab-btn ${tab === 'signin' ? 'active' : ''}`}
            onClick={() => {
              setTab('signin');
              setSelectedPinAccountId(null);
              resetMessages();
            }}
          >
            Username
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'create'}
            className={`account-tab-btn ${tab === 'create' ? 'active' : ''}`}
            onClick={() => {
              setTab('create');
              setSelectedPinAccountId(null);
              resetMessages();
            }}
          >
            + New Profile
          </button>
        </div>

        {errorMsg && <div className="account-error-banner">{errorMsg}</div>}

        {tab === 'switch' && (
          <div className="account-list">
            {accounts.map((acct) => {
              const isActive = activeAccount?.id === acct.id;
              const isPinOpen = selectedPinAccountId === acct.id;
              return (
                <div
                  key={acct.id}
                  className={`account-card-item ${isActive ? 'active' : ''}`}
                >
                  <button
                    type="button"
                    className="account-card-main"
                    onClick={() => handleSelectAccountCard(acct)}
                  >
                    <span className="account-avatar-dot large">
                      {acct.name.trim().charAt(0).toUpperCase() || 'A'}
                    </span>
                    <span className="account-card-meta">
                      <strong>
                        {acct.name} {acct.pinHash ? '🔒' : ''}
                      </strong>
                      <span>
                        @{acct.username} · {getProtocolLabel(acct.defaultProtocolId)}
                      </span>
                    </span>
                    <span className="account-card-badge">
                      {isActive ? 'Active' : 'Switch'}
                    </span>
                  </button>

                  {accounts.length > 1 && !isActive && (
                    <button
                      type="button"
                      className="account-delete-btn"
                      title={`Remove ${acct.name}`}
                      onClick={() => {
                        if (window.confirm(`Delete profile "${acct.name}" and its saved workout data?`)) {
                          onDeleteAccount(acct.id);
                          if (selectedPinAccountId === acct.id) setSelectedPinAccountId(null);
                        }
                      }}
                    >
                      ✕
                    </button>
                  )}

                  {isPinOpen && (
                    <form className="pin-prompt-row" onSubmit={handleSubmitSwitchPin}>
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        placeholder="4-digit PIN"
                        value={switchPin}
                        onChange={(e) => setSwitchPin(e.target.value)}
                        autoFocus
                      />
                      <button type="submit" className="btn-primary-sm">
                        Unlock
                      </button>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {tab === 'signin' && (
          <form className="auth-form" onSubmit={handleSubmitSignIn}>
            <label className="auth-field">
              <span>Username</span>
              <input
                type="text"
                placeholder="e.g. flavio"
                value={signInUsername}
                onChange={(e) => setSignInUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </label>
            <label className="auth-field">
              <span>PIN (if set)</span>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="Optional 4-digit PIN"
                value={signInPin}
                onChange={(e) => setSignInPin(e.target.value)}
              />
            </label>
            <button type="submit" className="btn-primary-full">
              Sign In
            </button>
          </form>
        )}

        {tab === 'create' && (
          <form className="auth-form" onSubmit={handleSubmitCreate}>
            <div className="auth-row-2">
              <label className="auth-field">
                <span>Display Name</span>
                <input
                  type="text"
                  placeholder="e.g. Alex"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                />
              </label>
              <label className="auth-field">
                <span>Username</span>
                <input
                  type="text"
                  placeholder="e.g. alexfit"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  required
                />
              </label>
            </div>

            <label className="auth-field">
              <span>4-Digit PIN (optional)</span>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="Leave blank for instant 1-tap login"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              />
            </label>

            <label className="auth-field">
              <span>Starting Protocol</span>
              <select
                value={newProtocolId}
                onChange={(e) => setNewProtocolId(e.target.value as ProtocolId)}
              >
                {PROTOCOL_OPTIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.durationBadge})
                  </option>
                ))}
              </select>
            </label>

            {showTrackPicker && (
              <div className="auth-field">
                <span>Starting Track</span>
                <div className="track-toggle-row">
                  <button
                    type="button"
                    className={`track-toggle-btn ${newTrack === 'strength' ? 'active' : ''}`}
                    onClick={() => setNewTrack('strength')}
                  >
                    Strength (A)
                  </button>
                  <button
                    type="button"
                    className={`track-toggle-btn ${newTrack === 'hypertrophy' ? 'active' : ''}`}
                    onClick={() => setNewTrack('hypertrophy')}
                  >
                    Hypertrophy (B)
                  </button>
                </div>
              </div>
            )}

            <button type="submit" className="btn-primary-full">
              Create Profile &amp; Start Training
            </button>
          </form>
        )}

        {activeAccount && (
          <div className="account-footer-actions">
            <div className="account-backup-row">
              <button
                type="button"
                className="mfp-secondary-btn"
                onClick={() => {
                  const workoutRaw = localStorage.getItem(
                    getAccountStorageKey(activeAccount.id)
                  );
                  const nutritionRaw = localStorage.getItem(
                    `bench275_nutrition_v1_${activeAccount.id}`
                  );
                  const payload = {
                    version: 1,
                    exportedAt: new Date().toISOString(),
                    account: activeAccount,
                    workout: workoutRaw ? JSON.parse(workoutRaw) : null,
                    nutrition: nutritionRaw ? JSON.parse(nutritionRaw) : null,
                  };
                  const blob = new Blob([JSON.stringify(payload, null, 2)], {
                    type: 'application/json',
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${activeAccount.username}-fitness-backup.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                Backup Data
              </button>
              <label className="mfp-secondary-btn" style={{ cursor: 'pointer' }}>
                Restore
                <input
                  type="file"
                  accept="application/json"
                  style={{ display: 'none' }}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const text = await file.text();
                      const parsed = JSON.parse(text) as {
                        workout?: unknown;
                        nutrition?: unknown;
                      };
                      if (parsed.workout) {
                        localStorage.setItem(
                          getAccountStorageKey(activeAccount.id),
                          JSON.stringify(parsed.workout)
                        );
                      }
                      if (parsed.nutrition) {
                        localStorage.setItem(
                          `bench275_nutrition_v1_${activeAccount.id}`,
                          JSON.stringify(parsed.nutrition)
                        );
                      }
                      window.location.reload();
                    } catch {
                      setErrorMsg('Invalid backup file.');
                    }
                  }}
                />
              </label>
            </div>
            <button
              type="button"
              className="btn-ghost-danger"
              onClick={() => {
                onLogout();
                setTab('switch');
                setSelectedPinAccountId(null);
              }}
            >
              Sign Out ({activeAccount.name})
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
