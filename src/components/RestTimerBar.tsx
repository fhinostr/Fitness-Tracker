import React, { useEffect, useRef, useState } from 'react';
import { Minus, Pause, Play, Plus, Timer, X } from 'lucide-react';

export interface ActiveTimer {
  key: number;
  exerciseName: string;
  durationSeconds: number;
}

interface RestTimerBarProps {
  timer: ActiveTimer | null;
  onClose: () => void;
}

function playCompletionBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    const tones = [587.33, 783.99, 1046.5];
    tones.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + i * 0.14 + 0.22
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.24);
    });
  } catch {
    // Audio context blocked or unavailable
  }
}

export const RestTimerBar: React.FC<RestTimerBarProps> = ({ timer, onClose }) => {
  const [remaining, setRemaining] = useState(0);
  const [total, setTotal] = useState(0);
  const [paused, setPaused] = useState(false);
  const beepedRef = useRef(false);

  useEffect(() => {
    if (!timer) return;
    setRemaining(timer.durationSeconds);
    setTotal(timer.durationSeconds);
    setPaused(false);
    beepedRef.current = false;
  }, [timer]);

  useEffect(() => {
    if (!timer || paused || remaining <= 0) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          if (!beepedRef.current) {
            beepedRef.current = true;
            playCompletionBeep();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timer, paused, remaining]);

  if (!timer) return null;

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const formatted = `${mins}:${secs.toString().padStart(2, '0')}`;
  const pct = total > 0 ? Math.max(0, Math.min(100, (remaining / total) * 100)) : 0;
  const isFinished = remaining === 0;

  const adjust = (delta: number) => {
    setRemaining((prev) => Math.max(0, prev + delta));
    setTotal((prev) => Math.max(15, prev + delta));
  };

  return (
    <div className={`rest-timer-bar ${isFinished ? 'rest-timer-finished' : ''}`}>
      <div className="rest-timer-progress" style={{ width: `${pct}%` }} />
      <div className="rest-timer-inner">
        <div className="rest-timer-left">
          <div className="rest-timer-icon">
            <Timer size={18} />
          </div>
          <div>
            <div className="rest-timer-label">
              {isFinished ? 'Rest Complete — Ready for Next Set!' : 'Rest Timer'}
            </div>
            <div className="rest-timer-sub">{timer.exerciseName}</div>
          </div>
        </div>

        <div className="rest-timer-clock">{formatted}</div>

        <div className="rest-timer-actions">
          <button
            type="button"
            className="timer-btn"
            onClick={() => adjust(-15)}
            title="Subtract 15 seconds"
          >
            <Minus size={14} />
            <span>15s</span>
          </button>
          <button
            type="button"
            className="timer-btn"
            onClick={() => adjust(15)}
            title="Add 15 seconds"
          >
            <Plus size={14} />
            <span>15s</span>
          </button>
          {!isFinished && (
            <button
              type="button"
              className="timer-btn timer-btn-primary"
              onClick={() => setPaused((p) => !p)}
              title={paused ? 'Resume' : 'Pause'}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          )}
          <button
            type="button"
            className="timer-btn timer-btn-close"
            onClick={onClose}
            title="Dismiss timer"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
