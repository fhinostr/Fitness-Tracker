import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Columns,
  Plus,
  Trash2,
  Video,
} from 'lucide-react';
import { getTodayIso } from '../hooks/useNutritionStore';
import {
  CheckInMediaItem,
  CheckInPose,
  deleteCheckInRecord,
  listCheckInsForAccount,
  saveCheckInRecord,
  WeeklyCheckInRecord,
} from '../utils/checkInMediaDb';

interface WeeklyCheckInsModalProps {
  open: boolean;
  accountId: string;
  currentWeek: number;
  onClose: () => void;
}

type CheckInView = 'timeline' | 'add' | 'compare';

export const WeeklyCheckInsModal: React.FC<WeeklyCheckInsModalProps> = ({
  open,
  accountId,
  currentWeek,
  onClose,
}) => {
  const [view, setView] = useState<CheckInView>('timeline');
  const [records, setRecords] = useState<WeeklyCheckInRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // New check-in form
  const [weekNum, setWeekNum] = useState(String(currentWeek));
  const [dateIso, setDateIso] = useState(getTodayIso());
  const [weightLbs, setWeightLbs] = useState('');
  const [notes, setNotes] = useState('');
  const [pose, setPose] = useState<CheckInPose>('Front');
  const [stagedMedia, setStagedMedia] = useState<CheckInMediaItem[]>([]);
  const [saving, setSaving] = useState(false);

  // Compare selectors
  const [compareLeftId, setCompareLeftId] = useState<string>('');
  const [compareRightId, setCompareRightId] = useState<string>('');

  const loadRecords = async () => {
    setLoading(true);
    try {
      const list = await listCheckInsForAccount(accountId);
      setRecords(list);
      if (list.length >= 2) {
        setCompareLeftId((prev) => prev || list[list.length - 1].id);
        setCompareRightId((prev) => prev || list[0].id);
      } else if (list.length === 1) {
        setCompareLeftId(list[0].id);
        setCompareRightId(list[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setWeekNum(String(currentWeek));
      loadRecords();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, accountId]);

  // Create & revoke object URLs for rendered media blobs
  const objectUrls = useMemo(() => {
    const map = new Map<string, string>();
    records.forEach((rec) => {
      rec.media.forEach((m) => {
        map.set(m.id, URL.createObjectURL(m.blob));
      });
    });
    stagedMedia.forEach((m) => {
      map.set(m.id, URL.createObjectURL(m.blob));
    });
    return map;
  }, [records, stagedMedia]);

  useEffect(() => {
    return () => {
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [objectUrls]);

  if (!open) return null;

  const handleAddMediaFiles = (
    files: FileList | null,
    kind: 'image' | 'video'
  ) => {
    if (!files || files.length === 0) return;
    const next: CheckInMediaItem[] = [];
    Array.from(files).forEach((file, idx) => {
      next.push({
        id: `med_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        kind,
        pose: kind === 'video' ? 'Video / Lift' : pose,
        mimeType: file.type || (kind === 'video' ? 'video/mp4' : 'image/jpeg'),
        blob: file,
        createdAt: new Date().toISOString(),
      });
    });
    setStagedMedia((prev) => [...prev, ...next]);
  };

  const handleSaveCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (stagedMedia.length === 0 && !notes.trim() && !weightLbs.trim()) return;
    setSaving(true);
    try {
      const record: WeeklyCheckInRecord = {
        id: `chk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        accountId,
        weekNumber: Math.max(1, parseInt(weekNum, 10) || currentWeek),
        dateIso,
        weightLbs: weightLbs.trim() ? Number(weightLbs) : undefined,
        notes: notes.trim(),
        media: stagedMedia,
        createdAt: new Date().toISOString(),
      };
      await saveCheckInRecord(record);
      setStagedMedia([]);
      setNotes('');
      setWeightLbs('');
      await loadRecords();
      setView('timeline');
    } finally {
      setSaving(false);
    }
  };

  const leftRec = records.find((r) => r.id === compareLeftId);
  const rightRec = records.find((r) => r.id === compareRightId);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card checkins-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3>Weekly Check-Ins</h3>
            <p className="account-modal-subtitle">
              Log progress photos &amp; videos each week to track visual changes
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="account-tabs">
          <button
            type="button"
            className={`account-tab-btn ${view === 'timeline' ? 'active' : ''}`}
            onClick={() => setView('timeline')}
          >
            Gallery ({records.length})
          </button>
          <button
            type="button"
            className={`account-tab-btn ${view === 'add' ? 'active' : ''}`}
            onClick={() => setView('add')}
          >
            <Plus size={13} /> New Check-In
          </button>
          <button
            type="button"
            className={`account-tab-btn ${view === 'compare' ? 'active' : ''}`}
            onClick={() => setView('compare')}
          >
            <Columns size={13} /> Compare
          </button>
        </div>

        {view === 'add' && (
          <form className="auth-form" onSubmit={handleSaveCheckIn}>
            <div className="auth-row-3">
              <label className="auth-field">
                <span>Week #</span>
                <input
                  type="number"
                  min="1"
                  value={weekNum}
                  onChange={(e) => setWeekNum(e.target.value)}
                />
              </label>
              <label className="auth-field">
                <span>Date</span>
                <input
                  type="date"
                  value={dateIso}
                  onChange={(e) => setDateIso(e.target.value)}
                />
              </label>
              <label className="auth-field">
                <span>Weight (lbs)</span>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 184.5"
                  value={weightLbs}
                  onChange={(e) => setWeightLbs(e.target.value)}
                />
              </label>
            </div>

            <div className="auth-field">
              <span>Photo Pose Tag</span>
              <div className="food-cat-pills">
                {(['Front', 'Side', 'Back', 'Video / Lift'] as CheckInPose[]).map(
                  (p) => (
                    <button
                      key={p}
                      type="button"
                      className={`food-cat-pill ${pose === p ? 'active' : ''}`}
                      onClick={() => setPose(p)}
                    >
                      {p}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="checkin-upload-row">
              <label className="checkin-upload-btn">
                <Camera size={16} />
                <span>Add Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  multiple
                  onChange={(e) => handleAddMediaFiles(e.target.files, 'image')}
                />
              </label>
              <label className="checkin-upload-btn">
                <Video size={16} />
                <span>Add Video</span>
                <input
                  type="file"
                  accept="video/*"
                  capture="environment"
                  onChange={(e) => handleAddMediaFiles(e.target.files, 'video')}
                />
              </label>
            </div>

            {stagedMedia.length > 0 && (
              <div className="checkin-media-grid">
                {stagedMedia.map((m) => {
                  const url = objectUrls.get(m.id);
                  return (
                    <div key={m.id} className="checkin-media-tile">
                      {m.kind === 'image' ? (
                        <img src={url} alt={m.pose} />
                      ) : (
                        <video src={url} controls playsInline />
                      )}
                      <span className="checkin-pose-tag">{m.pose}</span>
                      <button
                        type="button"
                        className="checkin-media-del"
                        onClick={() =>
                          setStagedMedia((prev) =>
                            prev.filter((x) => x.id !== m.id)
                          )
                        }
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <label className="auth-field">
              <span>Weekly Notes</span>
              <input
                type="text"
                placeholder="Strength, physique, sleep, energy..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>

            <button
              type="submit"
              className="btn-primary-full"
              disabled={saving}
            >
              {saving ? 'Saving Check-In...' : 'Save Weekly Check-In'}
            </button>
          </form>
        )}

        {view === 'timeline' && (
          <div className="checkin-timeline">
            {loading ? (
              <div className="food-empty-state">Loading check-ins...</div>
            ) : records.length === 0 ? (
              <div className="food-empty-state">
                <p>No weekly check-ins yet.</p>
                <button
                  type="button"
                  className="btn-primary-sm"
                  onClick={() => setView('add')}
                >
                  + Log Week {currentWeek} Check-In
                </button>
              </div>
            ) : (
              records.map((rec) => (
                <div key={rec.id} className="checkin-card">
                  <div className="checkin-card-head">
                    <div>
                      <strong>
                        Week {rec.weekNumber} · {rec.dateIso}
                      </strong>
                      {rec.weightLbs !== undefined && (
                        <span className="checkin-weight-pill">
                          {rec.weightLbs} lbs
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="mfp-remove-btn"
                      onClick={async () => {
                        await deleteCheckInRecord(rec.id);
                        await loadRecords();
                      }}
                      title="Delete check-in"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {rec.notes && <p className="checkin-notes">{rec.notes}</p>}

                  {rec.media.length > 0 && (
                    <div className="checkin-media-grid">
                      {rec.media.map((m) => {
                        const url = objectUrls.get(m.id);
                        return (
                          <div key={m.id} className="checkin-media-tile">
                            {m.kind === 'image' ? (
                              <img src={url} alt={`Week ${rec.weekNumber} ${m.pose}`} />
                            ) : (
                              <video src={url} controls playsInline />
                            )}
                            <span className="checkin-pose-tag">{m.pose}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {view === 'compare' && (
          <div className="checkin-compare-pane">
            {records.length < 2 ? (
              <div className="food-empty-state">
                Add at least 2 weekly check-ins to compare side-by-side!
              </div>
            ) : (
              <>
                <div className="auth-row-2">
                  <label className="auth-field">
                    <span>Before</span>
                    <select
                      value={compareLeftId}
                      onChange={(e) => setCompareLeftId(e.target.value)}
                    >
                      {records.map((r) => (
                        <option key={r.id} value={r.id}>
                          Week {r.weekNumber} ({r.dateIso})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="auth-field">
                    <span>Current / After</span>
                    <select
                      value={compareRightId}
                      onChange={(e) => setCompareRightId(e.target.value)}
                    >
                      {records.map((r) => (
                        <option key={r.id} value={r.id}>
                          Week {r.weekNumber} ({r.dateIso})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {leftRec?.weightLbs !== undefined &&
                  rightRec?.weightLbs !== undefined && (
                    <div className="checkin-delta-pill">
                      Weight Change:{' '}
                      <strong>
                        {rightRec.weightLbs - leftRec.weightLbs >= 0 ? '+' : ''}
                        {Math.round((rightRec.weightLbs - leftRec.weightLbs) * 10) /
                          10}{' '}
                        lbs
                      </strong>
                    </div>
                  )}

                <div className="checkin-compare-grid">
                  {[leftRec, rightRec].map((rec, idx) => (
                    <div key={idx} className="checkin-compare-col">
                      {rec ? (
                        <>
                          <strong>
                            Week {rec.weekNumber}
                            {rec.weightLbs ? ` · ${rec.weightLbs} lbs` : ''}
                          </strong>
                          {rec.media[0] ? (
                            rec.media[0].kind === 'image' ? (
                              <img
                                src={objectUrls.get(rec.media[0].id)}
                                alt={`Week ${rec.weekNumber}`}
                              />
                            ) : (
                              <video
                                src={objectUrls.get(rec.media[0].id)}
                                controls
                                playsInline
                              />
                            )
                          ) : (
                            <div className="food-empty-state">No media</div>
                          )}
                        </>
                      ) : null}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
