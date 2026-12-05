import React from 'react';
import { Activity, CheckCircle2, Circle, HeartPulse } from 'lucide-react';
import { CardioPrescription, CardioVerification } from '../types/workout';

interface CardioCardProps {
  cardio: CardioPrescription;
  verification?: CardioVerification;
  onToggleVerify: (cardio: CardioPrescription) => void;
  onUpdateField: (
    cardio: CardioPrescription,
    field: 'modality' | 'duration_minutes' | 'avg_hr_bpm',
    value: string
  ) => void;
}

export const CardioCard: React.FC<CardioCardProps> = ({
  cardio,
  verification,
  onToggleVerify,
  onUpdateField,
}) => {
  const isVerified = verification?.verified ?? false;
  const modality =
    verification?.modality ??
    (cardio.zone === 'Zone2' ? 'Step Climber' : 'HIIT Intervals');
  const duration =
    verification?.duration_minutes ?? String(cardio.duration_minutes);
  const avgHr =
    verification?.avg_hr_bpm ??
    (cardio.hr_target_bpm ? String(cardio.hr_target_bpm[0] + 7) : '134');

  return (
    <div className={`exercise-card cardio-card ${isVerified ? 'card-verified' : ''}`}>
      <div className="exercise-card-header">
        <div className="exercise-title-group">
          <div className="badge-row">
            <span
              className={`badge ${
                cardio.zone === 'Zone2' ? 'badge-cardio' : 'badge-hiit'
              }`}
            >
              <HeartPulse size={12} />
              {cardio.zone === 'Zone2' ? 'ZONE 2 AEROBIC BASE' : 'ZONE 4–5 VO2 MAX / HIIT'}
            </span>
            <span className="badge badge-muted">
              {cardio.placement === 'PostLift' ? 'Post-Lift' : 'Rest Day Conditioning'}
            </span>
            {cardio.is_optional && <span className="badge badge-optional">Optional</span>}
          </div>

          <h3 className="exercise-name">{cardio.title}</h3>
          <p className="exercise-cue">{cardio.rule_note}</p>
        </div>

        <button
          type="button"
          className={`verify-btn ${isVerified ? 'verify-btn-done' : ''}`}
          onClick={() => onToggleVerify(cardio)}
        >
          {isVerified ? <CheckCircle2 size={18} /> : <Circle size={18} />}
          <span>{isVerified ? 'Cardio Verified' : 'Verify Cardio'}</span>
        </button>
      </div>

      <div className="prescription-strip">
        <div className="prescription-pill">
          <span className="pill-label">Target Duration</span>
          <span className="pill-value">{cardio.duration_display}</span>
        </div>
        {cardio.hr_target_bpm && (
          <div className="prescription-pill">
            <span className="pill-label">Target HR Zone</span>
            <span className="pill-value">
              {cardio.hr_target_bpm[0]}–{cardio.hr_target_bpm[1]} bpm
            </span>
          </div>
        )}
        <div className="prescription-pill">
          <span className="pill-label">Permitted Modalities</span>
          <span className="pill-value">{cardio.modalities}</span>
        </div>
      </div>

      <div className="cardio-inputs-row">
        <label className="cardio-field">
          <span>Modality</span>
          <select
            value={modality}
            onChange={(e) => onUpdateField(cardio, 'modality', e.target.value)}
          >
            {cardio.zone === 'Zone2' ? (
              <>
                <option value="Step Climber">Step Climber (Steady)</option>
                <option value="Easy Jog / Run">Easy Jog / Run</option>
                <option value="Zone 2 Spin Class">Zone 2 Spin Class</option>
                <option value="Incline Walk">Incline Treadmill Walk</option>
              </>
            ) : (
              <>
                <option value="HIIT Intervals">20–30m HIIT Intervals</option>
                <option value="Gym Spin Class">45–60m Gym Spin Class</option>
                <option value="Row / Bike Sprints">VO2 Max Bike Intervals</option>
              </>
            )}
          </select>
        </label>

        <label className="cardio-field">
          <span>Actual Mins</span>
          <input
            type="number"
            min={5}
            max={120}
            value={duration}
            onChange={(e) =>
              onUpdateField(cardio, 'duration_minutes', e.target.value)
            }
          />
        </label>

        <label className="cardio-field">
          <span>
            <Activity size={12} style={{ display: 'inline', marginRight: 4 }} />
            Avg HR (bpm)
          </span>
          <input
            type="number"
            min={80}
            max={210}
            value={avgHr}
            onChange={(e) => onUpdateField(cardio, 'avg_hr_bpm', e.target.value)}
          />
        </label>
      </div>
    </div>
  );
};
