import React from 'react';
import { CheckCircle2, Share, Smartphone, WifiOff, X } from 'lucide-react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PhoneInstallModalProps {
  open: boolean;
  onClose: () => void;
  installPrompt: BeforeInstallPromptEvent | null;
  onTriggerNativeInstall: () => void;
  lanUrl?: string;
}

export const PhoneInstallModal: React.FC<PhoneInstallModalProps> = ({
  open,
  onClose,
  installPrompt,
  onTriggerNativeInstall,
}) => {
  if (!open) return null;

  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="phone-install-title"
      >
        <div className="modal-header">
          <div className="modal-title-wrap">
            <div className="brand-logo">
              <Smartphone size={18} />
            </div>
            <div>
              <h2 id="phone-install-title" className="panel-title">
                Get Bench 275 on Your Phone
              </h2>
              <p className="panel-subtitle">
                Full-screen Home Screen app · Works offline in the gym
              </p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {isStandalone ? (
          <div className="install-installed-banner">
            <CheckCircle2 size={18} />
            <span>You’re already running Bench 275 as a Home Screen app!</span>
          </div>
        ) : (
          <>
            {installPrompt && (
              <button
                type="button"
                className="native-install-cta"
                onClick={onTriggerNativeInstall}
              >
                <Smartphone size={17} />
                <span>Install Bench 275 App Now</span>
              </button>
            )}

            <div className="install-steps-grid">
              <div className="install-step-box">
                <div className="install-os-title">iPhone (Safari)</div>
                <ol className="install-steps-list">
                  <li>
                    Open your hosted app link (or local Wi-Fi URL) in{' '}
                    <strong>Safari</strong> on your iPhone.
                  </li>
                  <li>
                    Tap the <strong>Share</strong> icon{' '}
                    <Share size={13} style={{ display: 'inline', verticalAlign: 'middle' }} />{' '}
                    in the bottom bar.
                  </li>
                  <li>
                    Scroll down and tap <strong>Add to Home Screen</strong> →{' '}
                    <strong>Add</strong>.
                  </li>
                </ol>
              </div>

              <div className="install-step-box">
                <div className="install-os-title">Android (Chrome)</div>
                <ol className="install-steps-list">
                  <li>Open your app URL in <strong>Chrome</strong>.</li>
                  <li>
                    Tap the <strong>⋮ Menu</strong> in the top-right corner.
                  </li>
                  <li>
                    Tap <strong>Install app</strong> or{' '}
                    <strong>Add to Home screen</strong>.
                  </li>
                </ol>
              </div>
            </div>
          </>
        )}

        <div className="install-offline-note">
          <WifiOff size={15} className="icon-emerald" />
          <span>
            <strong>Gym-Ready Offline Storage:</strong> All 8 weeks of workouts and
            every verified set save directly on your phone (`localStorage` +
            offline Service Worker), so zero gym signal is never a problem.
          </span>
        </div>
      </div>
    </div>
  );
};
