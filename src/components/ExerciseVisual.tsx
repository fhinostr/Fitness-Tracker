import React, { useId, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

type VisualKind =
  | 'flat_bench'
  | 'incline_press'
  | 'overhead_press'
  | 'lateral_raise'
  | 'face_pull'
  | 'tricep_ext'
  | 'chest_fly'
  | 'pullup'
  | 'lat_pulldown'
  | 'horizontal_row'
  | 'bicep_curl'
  | 'hamstring_curl'
  | 'leg_extension'
  | 'hack_squat'
  | 'split_squat'
  | 'glute_bridge'
  | 'calf_raise'
  | 'cardio'
  | 'mobility';

interface VisualSpec {
  kind: VisualKind;
  muscleTag: string;
  equipmentTag: string;
}

function detectVisualSpec(name: string): VisualSpec {
  const n = name.toLowerCase();

  if (n.includes('skullcrusher') || (n.includes('overhead') && n.includes('extension'))) {
    return { kind: 'tricep_ext', muscleTag: 'TRICEPS LONG HEAD', equipmentTag: 'CABLE / FREE WEIGHT' };
  }
  if (n.includes('preacher') || (n.includes('incline') && n.includes('curl')) || n.includes('curl')) {
    if (n.includes('hamstring')) {
      return { kind: 'hamstring_curl', muscleTag: 'HAMSTRINGS', equipmentTag: 'HAMSTRING CURL' };
    }
    return { kind: 'bicep_curl', muscleTag: 'BICEPS · BRACHIALIS', equipmentTag: 'CURL VARIATION' };
  }
  if (n.includes('rdl') || n.includes('romanian') || n.includes('hamstring') || n.includes('back/glute-ham')) {
    return { kind: 'hamstring_curl', muscleTag: 'HAMSTRINGS · POSTERIOR', equipmentTag: 'POSTERIOR CHAIN' };
  }
  if (n.includes('incline') && n.includes('lateral')) {
    return { kind: 'lateral_raise', muscleTag: 'SIDE DELTS', equipmentTag: 'DUMBBELLS' };
  }
  if (n.includes('incline')) {
    return { kind: 'incline_press', muscleTag: 'UPPER CHEST · DELTS', equipmentTag: '30° INCLINE PRESS' };
  }
  if (n.includes('pushdown') || n.includes('tricep') || n.includes('dip') || n.includes('jm press')) {
    return { kind: 'tricep_ext', muscleTag: 'TRICEPS', equipmentTag: 'PRESSDOWN / EXTENSION' };
  }
  if (n.includes('pike push-up') || n.includes('overhead press') || n.includes('shoulder press') || n.includes('ohp') || n.includes('landmine')) {
    return { kind: 'overhead_press', muscleTag: 'SHOULDERS · TRICEPS', equipmentTag: 'OVERHEAD PRESS' };
  }
  if (n.includes('lateral raise')) {
    return { kind: 'lateral_raise', muscleTag: 'SIDE DELTS', equipmentTag: 'ABDUCTION' };
  }
  if (n.includes('face pull') || n.includes('rear delt') || n.includes('external rotation')) {
    return { kind: 'face_pull', muscleTag: 'REAR DELTS · CUFF', equipmentTag: 'POSTERIOR FLY / PULL' };
  }
  if (n.includes('flies') || n.includes('fly') || n.includes('pec-deck') || n.includes('pec deck')) {
    return { kind: 'chest_fly', muscleTag: 'MID CHEST', equipmentTag: 'FLY / PEC-DECK' };
  }
  if (n.includes('pull-up') || n.includes('pullup') || n.includes('chin-up')) {
    return { kind: 'pullup', muscleTag: 'LATS · UPPER BACK', equipmentTag: 'PULL-UP BAR' };
  }
  if (n.includes('pulldown') || n.includes('high row') || n.includes('pullover')) {
    return { kind: 'lat_pulldown', muscleTag: 'LATS', equipmentTag: 'VERTICAL PULL' };
  }
  if (n.includes('row')) {
    return { kind: 'horizontal_row', muscleTag: 'MID BACK · LATS', equipmentTag: 'HORIZONTAL ROW' };
  }
  if (n.includes('bulgarian') || n.includes('lunge') || n.includes('single-leg press') || n.includes('step-up') || n.includes('cossack')) {
    return { kind: 'split_squat', muscleTag: 'QUADS · GLUTES', equipmentTag: 'UNILATERAL LEG' };
  }
  if (n.includes('leg extension') || n.includes('sissy') || n.includes('goblet') || n.includes('hip abduction')) {
    return { kind: 'leg_extension', muscleTag: n.includes('abduction') ? 'GLUTE MEDIUS' : 'QUADS', equipmentTag: n.includes('abduction') ? 'ABDUCTION MACHINE' : 'QUAD EXTENSION' };
  }
  if (n.includes('hack squat') || n.includes('squat') || n.includes('leg press') || n.includes('pendulum')) {
    return { kind: 'hack_squat', muscleTag: 'QUADS · GLUTES', equipmentTag: 'COMPOUND SQUAT / SLED' };
  }
  if (n.includes('glute bridge') || n.includes('hip thrust') || n.includes('pull-through') || n.includes('kickback')) {
    return { kind: 'glute_bridge', muscleTag: 'GLUTES · POSTERIOR', equipmentTag: 'GLUTE / HIP EXTENSION' };
  }
  if (n.includes('calf') || n.includes('toe-press')) {
    return { kind: 'calf_raise', muscleTag: 'CALVES', equipmentTag: 'PLANTARFLEXION' };
  }
  if (n.includes('plank') || n.includes('hollow') || n.includes('hanging leg raise') || n.includes('cable crunch')) {
    return { kind: 'mobility', muscleTag: 'CORE · ANTI-ROTATION', equipmentTag: 'CORE / STABILITY' };
  }
  if (n.includes('push-up') || n.includes('pushup') || n.includes('floor press')) {
    return { kind: 'flat_bench', muscleTag: 'CHEST · TRICEPS · DELTS', equipmentTag: 'HORIZONTAL PRESS' };
  }
  if (
    n.includes('zone 2') ||
    n.includes('hiit') ||
    n.includes('vo2') ||
    n.includes('cardio') ||
    n.includes('spin')
  ) {
    return { kind: 'cardio', muscleTag: 'AEROBIC ENGINE', equipmentTag: 'CONDITIONING' };
  }
  if (
    n.includes('mobility') ||
    n.includes('rest') ||
    n.includes('recovery') ||
    n.includes('walk') ||
    n.includes('foam')
  ) {
    if (n.includes('bench warm-up') || n.includes('1rm warm-up')) {
      return { kind: 'flat_bench', muscleTag: 'CHEST · TRICEPS · CUFF', equipmentTag: 'BENCH RAMP' };
    }
    return { kind: 'mobility', muscleTag: 'RECOVERY & MOBILITY', equipmentTag: 'ACTIVE RECOVERY' };
  }
  return {
    kind: 'flat_bench',
    muscleTag: n.includes('close-grip') ? 'TRICEPS · CHEST' : 'CHEST · FRONT DELTS · TRICEPS',
    equipmentTag: 'BENCH PRESS',
  };
}

interface ExerciseVisualProps {
  exerciseName: string;
  compact?: boolean;
}

const SMOOTH_SPLINE = '0.42 0 0.58 1; 0.42 0 0.58 1';

export const ExerciseVisual: React.FC<ExerciseVisualProps> = ({
  exerciseName,
  compact = false,
}) => {
  const spec = detectVisualSpec(exerciseName);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [paused, setPaused] = useState(false);
  const rawId = useId();
  const glowId = `redGlow_${rawId.replace(/[^a-zA-Z0-9_]/g, '')}`;

  const nLower = exerciseName.toLowerCase();
  const isPausedBench = nLower.includes('paused');
  const isSpeedBench = nLower.includes('speed') || nLower.includes('explosive');

  const toggleMotion = () => {
    const svg = svgRef.current;
    if (!svg) return;
    if (paused) {
      svg.unpauseAnimations?.();
      setPaused(false);
    } else {
      svg.pauseAnimations?.();
      setPaused(true);
    }
  };

  const renderArtwork = () => {
    switch (spec.kind) {
      case 'flat_bench': {
        const dur = isPausedBench ? '3.1s' : isSpeedBench ? '1.5s' : '2.3s';
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <line x1="94" y1="50" x2="94" y2="154" stroke="#52525b" strokeWidth="5" strokeLinecap="round" />
            <rect x="78" y="114" width="136" height="10" rx="4" fill="#d4d4d8" />
            <line x1="98" y1="124" x2="98" y2="154" stroke="#71717a" strokeWidth="5" />
            <line x1="194" y1="124" x2="194" y2="154" stroke="#71717a" strokeWidth="5" />

            {/* Athlete Head, Torso Arch & Planted Legs */}
            <circle cx="96" cy="103" r="10" fill="#ffffff" />
            <path d="M108 106 Q138 94 174 108" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" fill="none" />
            <ellipse cx="128" cy="99" rx="18" ry="8" fill="#ef233c">
              <animate
                attributeName="opacity"
                values="0.65;1;0.65"
                dur={dur}
                repeatCount="indefinite"
              />
            </ellipse>
            <path d="M174 109 L212 114 L224 150" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />

            {/* Dynamic Pressing Arm + Barbell Assembly */}
            <g>
              {isPausedBench ? (
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values="0 0; 0 26; 0 26; 0 0"
                  keyTimes="0; 0.34; 0.66; 1"
                  dur={dur}
                  repeatCount="indefinite"
                />
              ) : (
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values="0 0; 0 26; 0 0"
                  keyTimes="0; 0.5; 1"
                  calcMode="spline"
                  keySplines={SMOOTH_SPLINE}
                  dur={dur}
                  repeatCount="indefinite"
                />
              )}
              <line x1="122" y1="88" x2="122" y2="52" stroke="#ef233c" strokeWidth="8" strokeLinecap="round" />
              <line x1="86" y1="50" x2="158" y2="50" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
              <rect x="116" y="32" width="12" height="36" rx="3" fill="#ef233c" stroke="#ffffff" strokeWidth="1.5" />
            </g>
            {/* Upper Arm Anchor */}
            <line x1="122" y1="100" x2="122" y2="80" stroke="#ef233c" strokeWidth="8" strokeLinecap="round" />

            {/* Force Vector Guide */}
            <path d="M168 88 L168 42 M162 49 L168 41 L174 49" stroke="#ef233c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.75" />
          </>
        );
      }

      case 'incline_press':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <line x1="94" y1="78" x2="158" y2="126" stroke="#d4d4d8" strokeWidth="9" strokeLinecap="round" />
            <line x1="158" y1="126" x2="196" y2="118" stroke="#d4d4d8" strokeWidth="9" strokeLinecap="round" />
            <line x1="126" y1="104" x2="114" y2="154" stroke="#71717a" strokeWidth="5" />
            <line x1="176" y1="124" x2="184" y2="154" stroke="#71717a" strokeWidth="5" />

            <circle cx="106" cy="68" r="10" fill="#ffffff" />
            <line x1="116" y1="78" x2="160" y2="115" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
            <ellipse cx="132" cy="86" rx="14" ry="8" transform="rotate(34 132 86)" fill="#ef233c">
              <animate attributeName="opacity" values="0.65;1;0.65" dur="2.2s" repeatCount="indefinite" />
            </ellipse>
            <path d="M160 115 L198 112 L212 150" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />

            {/* Moving Incline Press Arm + DB */}
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; -6 22; 0 0"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.2s"
                repeatCount="indefinite"
              />
              <line x1="133" y1="78" x2="142" y2="42" stroke="#ef233c" strokeWidth="8" strokeLinecap="round" />
              <rect x="128" y="36" width="28" height="9" rx="3" fill="#ffffff" />
              <rect x="126" y="32" width="7" height="17" rx="2" fill="#ef233c" />
              <rect x="151" y="32" width="7" height="17" rx="2" fill="#ef233c" />
            </g>
            <line x1="130" y1="86" x2="134" y2="72" stroke="#ef233c" strokeWidth="8" strokeLinecap="round" />
          </>
        );

      case 'overhead_press':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <circle cx="160" cy="68" r="10" fill="#ffffff" />
            <line x1="160" y1="82" x2="160" y2="122" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" />
            <circle cx="142" cy="82" r="8" fill="#ef233c">
              <animate attributeName="opacity" values="0.65;1;0.65" dur="2.2s" repeatCount="indefinite" />
            </circle>
            <circle cx="178" cy="82" r="8" fill="#ef233c">
              <animate attributeName="opacity" values="0.65;1;0.65" dur="2.2s" repeatCount="indefinite" />
            </circle>

            {/* Pressing Dumbbells Overhead */}
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; 0 22; 0 0"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.2s"
                repeatCount="indefinite"
              />
              <path d="M136 74 L126 58 L128 34" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M184 74 L194 58 L192 34" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <rect x="114" y="28" width="28" height="8" rx="2" fill="#ef233c" />
              <rect x="178" y="28" width="28" height="8" rx="2" fill="#ef233c" />
            </g>

            <rect x="142" y="124" width="36" height="8" rx="3" fill="#71717a" />
            <line x1="160" y1="132" x2="160" y2="154" stroke="#52525b" strokeWidth="5" />
            <path d="M152 122 L134 150 M168 122 L186 150" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />
          </>
        );

      case 'lateral_raise':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <circle cx="160" cy="48" r="10" fill="#ffffff" />
            <line x1="160" y1="62" x2="160" y2="108" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" />
            <circle cx="144" cy="66" r="8" fill="#ef233c" />
            <circle cx="176" cy="66" r="8" fill="#ef233c" />

            {/* Left Arm Abducting Around Left Shoulder (144, 66) */}
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 144 66; -52 144 66; 0 144 66"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.1s"
                repeatCount="indefinite"
              />
              <line x1="144" y1="66" x2="98" y2="62" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
              <rect x="86" y="56" width="16" height="11" rx="3" fill="#ef233c" />
            </g>

            {/* Right Arm Abducting Around Right Shoulder (176, 66) */}
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 176 66; 52 176 66; 0 176 66"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.1s"
                repeatCount="indefinite"
              />
              <line x1="176" y1="66" x2="222" y2="62" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
              <rect x="218" y="56" width="16" height="11" rx="3" fill="#ef233c" />
            </g>

            <line x1="153" y1="108" x2="144" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="167" y1="108" x2="176" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
          </>
        );

      case 'face_pull':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <line x1="76" y1="28" x2="76" y2="154" stroke="#71717a" strokeWidth="7" strokeLinecap="round" />
            <circle cx="82" cy="54" r="6" fill="#ef233c" />

            <circle cx="198" cy="52" r="10" fill="#ffffff" />
            <line x1="198" y1="66" x2="206" y2="110" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
            <circle cx="194" cy="70" r="8" fill="#ef233c">
              <animate attributeName="opacity" values="0.6;1;0.6" dur="2.1s" repeatCount="indefinite" />
            </circle>

            {/* Animated Cable + Pulling Forearm */}
            <line x1="86" y1="54" x2="180" y2="56" stroke="#a1a1aa" strokeWidth="2.5">
              <animate attributeName="x2" values="182;148;182" dur="2.1s" repeatCount="indefinite" />
            </line>
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; -30 0; 0 0"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.1s"
                repeatCount="indefinite"
              />
              <circle cx="180" cy="56" r="5" fill="#ef233c" />
              <line x1="180" y1="56" x2="192" y2="70" stroke="#ef233c" strokeWidth="7" strokeLinecap="round" />
            </g>

            <line x1="202" y1="110" x2="186" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="210" y1="110" x2="222" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
          </>
        );

      case 'tricep_ext':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <line x1="92" y1="28" x2="92" y2="154" stroke="#71717a" strokeWidth="7" strokeLinecap="round" />
            <circle cx="98" cy="38" r="5" fill="#ef233c" />
            <line x1="102" y1="38" x2="154" y2="96" stroke="#a1a1aa" strokeWidth="2.5">
              <animate attributeName="y2" values="114;76;114" dur="2.0s" repeatCount="indefinite" />
            </line>

            <circle cx="176" cy="50" r="10" fill="#ffffff" />
            <line x1="176" y1="64" x2="176" y2="110" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
            {/* Fixed Upper Arm + Tricep */}
            <line x1="172" y1="68" x2="168" y2="92" stroke="#ef233c" strokeWidth="9" strokeLinecap="round" />

            {/* Forearm Extending Around Fixed Elbow (168, 92) */}
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 168 92; 58 168 92; 0 168 92"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.0s"
                repeatCount="indefinite"
              />
              <line x1="168" y1="92" x2="152" y2="116" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
              <circle cx="152" cy="116" r="4.5" fill="#ef233c" />
            </g>

            <line x1="171" y1="110" x2="164" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="181" y1="110" x2="188" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
          </>
        );

      case 'chest_fly':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <line x1="68" y1="36" x2="68" y2="154" stroke="#52525b" strokeWidth="6" />
            <line x1="252" y1="36" x2="252" y2="154" stroke="#52525b" strokeWidth="6" />
            <circle cx="160" cy="50" r="10" fill="#ffffff" />
            <rect x="148" y="64" width="24" height="44" rx="8" fill="#ffffff" />
            <rect x="150" y="68" width="20" height="16" rx="4" fill="#ef233c">
              <animate attributeName="opacity" values="1;0.6;1" dur="2.3s" repeatCount="indefinite" />
            </rect>

            {/* Left Fly Arm */}
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 148 72; 42 148 72; 0 148 72"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.3s"
                repeatCount="indefinite"
              />
              <line x1="148" y1="72" x2="148" y2="96" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
              <circle cx="148" cy="96" r="5" fill="#ef233c" />
            </g>

            {/* Right Fly Arm */}
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 172 72; -42 172 72; 0 172 72"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.3s"
                repeatCount="indefinite"
              />
              <line x1="172" y1="72" x2="172" y2="96" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
              <circle cx="172" cy="96" r="5" fill="#ef233c" />
            </g>

            <line x1="154" y1="108" x2="148" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="166" y1="108" x2="172" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
          </>
        );

      case 'pullup':
        return (
          <>
            <line x1="86" y1="26" x2="86" y2="154" stroke="#52525b" strokeWidth="6" />
            <line x1="234" y1="26" x2="234" y2="154" stroke="#52525b" strokeWidth="6" />
            <line x1="76" y1="32" x2="244" y2="32" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />

            {/* Hands gripped fixed on bar */}
            <circle cx="122" cy="32" r="4.5" fill="#ffffff" />
            <circle cx="198" cy="32" r="4.5" fill="#ffffff" />
            <line x1="122" y1="32" x2="138" y2="62" stroke="#ffffff" strokeWidth="6.5" strokeLinecap="round">
              <animate attributeName="y2" values="52;80;52" dur="2.4s" repeatCount="indefinite" />
            </line>
            <line x1="198" y1="32" x2="182" y2="62" stroke="#ffffff" strokeWidth="6.5" strokeLinecap="round">
              <animate attributeName="y2" values="52;80;52" dur="2.4s" repeatCount="indefinite" />
            </line>

            {/* Body Pulling Chin Over Bar */}
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 -4; 0 24; 0 -4"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.4s"
                repeatCount="indefinite"
              />
              <circle cx="160" cy="46" r="10" fill="#ffffff" />
              <path d="M144 60 L176 60 L168 102 L152 102 Z" fill="#ef233c" />
              <path d="M155 102 L152 132 L160 140 M165 102 L168 132" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" fill="none" />
            </g>
          </>
        );

      case 'lat_pulldown':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <line x1="110" y1="20" x2="110" y2="154" stroke="#52525b" strokeWidth="6" />
            <line x1="110" y1="22" x2="166" y2="22" stroke="#71717a" strokeWidth="6" />

            {/* Dynamic Cable + Lat Bar + Pulling Hands */}
            <line x1="166" y1="22" x2="166" y2="48" stroke="#a1a1aa" strokeWidth="2.5">
              <animate attributeName="y2" values="40;70;40" dur="2.3s" repeatCount="indefinite" />
            </line>

            <circle cx="166" cy="64" r="9" fill="#ffffff" />
            <path d="M154 76 L178 76 L173 116 L159 116 Z" fill="#ef233c">
              <animate attributeName="opacity" values="0.65;1;0.65" dur="2.3s" repeatCount="indefinite" />
            </path>

            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 -6; 0 24; 0 -6"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.3s"
                repeatCount="indefinite"
              />
              <line x1="134" y1="46" x2="198" y2="46" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="138" y1="46" x2="154" y2="68" stroke="#ffffff" strokeWidth="6.5" strokeLinecap="round" />
              <line x1="194" y1="46" x2="178" y2="68" stroke="#ffffff" strokeWidth="6.5" strokeLinecap="round" />
            </g>

            <rect x="148" y="118" width="36" height="8" rx="3" fill="#71717a" />
            <line x1="166" y1="126" x2="166" y2="154" stroke="#52525b" strokeWidth="5" />
          </>
        );

      case 'horizontal_row':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <circle cx="132" cy="58" r="10" fill="#ffffff" />
            <line x1="140" y1="68" x2="182" y2="100" stroke="#ef233c" strokeWidth="14" strokeLinecap="round">
              <animate attributeName="opacity" values="0.7;1;0.7" dur="2.1s" repeatCount="indefinite" />
            </line>
            <path d="M182 100 L172 150 M186 102 L198 150" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />

            {/* Barbell & Elbow Rowing Into Torso */}
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; -14 20; 0 0"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.1s"
                repeatCount="indefinite"
              />
              <path d="M150 74 L168 68 L148 98" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <circle cx="144" cy="104" r="13" fill="#ef233c" stroke="#ffffff" strokeWidth="2.5" />
            </g>
          </>
        );

      case 'bicep_curl':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <circle cx="156" cy="46" r="10" fill="#ffffff" />
            <line x1="156" y1="60" x2="156" y2="108" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" />
            {/* Fixed Upper Arm + Bicep */}
            <line x1="156" y1="66" x2="156" y2="92" stroke="#ef233c" strokeWidth="9" strokeLinecap="round" />

            {/* Forearm + Dumbbell Curling Around Elbow (156, 92) */}
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="12 156 92; -88 156 92; 12 156 92"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.1s"
                repeatCount="indefinite"
              />
              <line x1="156" y1="92" x2="128" y2="74" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
              <rect x="116" y="66" width="20" height="10" rx="3" fill="#ef233c" stroke="#ffffff" strokeWidth="1.5" />
            </g>

            <line x1="151" y1="108" x2="144" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="161" y1="108" x2="168" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
          </>
        );

      case 'hamstring_curl':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <line x1="76" y1="112" x2="196" y2="118" stroke="#71717a" strokeWidth="9" strokeLinecap="round" />
            <line x1="96" y1="115" x2="96" y2="154" stroke="#52525b" strokeWidth="5" />
            <line x1="180" y1="118" x2="180" y2="154" stroke="#52525b" strokeWidth="5" />

            <circle cx="84" cy="96" r="9" fill="#ffffff" />
            <line x1="96" y1="102" x2="154" y2="106" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
            <line x1="154" y1="106" x2="196" y2="108" stroke="#ef233c" strokeWidth="11" strokeLinecap="round" />

            {/* Lower Leg Curling Around Knee (196, 108) */}
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 196 108; 86 196 108; 0 196 108"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.3s"
                repeatCount="indefinite"
              />
              <line x1="196" y1="108" x2="182" y2="66" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
              <circle cx="182" cy="66" r="6" fill="#ef233c" />
            </g>
          </>
        );

      case 'leg_extension':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <line x1="116" y1="58" x2="126" y2="112" stroke="#71717a" strokeWidth="8" strokeLinecap="round" />
            <line x1="126" y1="112" x2="168" y2="112" stroke="#71717a" strokeWidth="8" strokeLinecap="round" />
            <line x1="146" y1="112" x2="146" y2="154" stroke="#52525b" strokeWidth="5" />

            <circle cx="132" cy="50" r="9" fill="#ffffff" />
            <line x1="134" y1="62" x2="140" y2="102" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
            <line x1="140" y1="102" x2="182" y2="102" stroke="#ef233c" strokeWidth="12" strokeLinecap="round" />

            {/* Shin + Roller Extending Around Knee (182, 102) */}
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 182 102; 72 182 102; 0 182 102"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.2s"
                repeatCount="indefinite"
              />
              <line x1="182" y1="102" x2="226" y2="96" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
              <circle cx="223" cy="96" r="6" fill="#ef233c" />
            </g>
          </>
        );

      case 'hack_squat':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <line x1="88" y1="42" x2="196" y2="150" stroke="#52525b" strokeWidth="6" />
            <line x1="186" y1="150" x2="222" y2="124" stroke="#d4d4d8" strokeWidth="6" strokeLinecap="round" />

            {/* Sled + Torso Gliding Along 45° Rail */}
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; 22 22; 0 0"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.4s"
                repeatCount="indefinite"
              />
              <circle cx="116" cy="54" r="9" fill="#ffffff" />
              <line x1="122" y1="64" x2="150" y2="94" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
              <rect x="96" y="40" width="12" height="28" rx="3" transform="rotate(-45 96 40)" fill="#ef233c" />
              <line x1="150" y1="94" x2="184" y2="90" stroke="#ef233c" strokeWidth="11" strokeLinecap="round" />
            </g>
            <line x1="194" y1="104" x2="204" y2="136" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
          </>
        );

      case 'split_squat':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <rect x="198" y="118" width="44" height="10" rx="3" fill="#71717a" />
            <line x1="210" y1="128" x2="210" y2="154" stroke="#52525b" strokeWidth="5" />
            <line x1="232" y1="128" x2="232" y2="154" stroke="#52525b" strokeWidth="5" />

            {/* Fixed Front Shin & Rear Foot Anchor */}
            <line x1="116" y1="114" x2="116" y2="150" stroke="#ef233c" strokeWidth="10" strokeLinecap="round" />
            <line x1="180" y1="132" x2="206" y2="118" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />

            {/* Upper Body + Thighs Lunging Vertically */}
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 -8; 0 14; 0 -8"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.3s"
                repeatCount="indefinite"
              />
              <circle cx="144" cy="48" r="10" fill="#ffffff" />
              <line x1="144" y1="62" x2="148" y2="104" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
              <line x1="148" y1="104" x2="116" y2="112" stroke="#ef233c" strokeWidth="10" strokeLinecap="round" />
              <line x1="148" y1="104" x2="178" y2="128" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />
              <rect x="138" y="96" width="16" height="10" rx="2" fill="#ef233c" stroke="#ffffff" strokeWidth="1.5" />
            </g>
          </>
        );

      case 'glute_bridge':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <rect x="74" y="106" width="38" height="48" rx="5" fill="#52525b" />
            <circle cx="96" cy="90" r="9" fill="#ffffff" />
            <line x1="206" y1="104" x2="206" y2="150" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" />

            {/* Hips + Plate Driving Up Around Upper-Back Pivot (106, 98) */}
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 106 98; 22 106 98; 0 106 98"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="2.2s"
                repeatCount="indefinite"
              />
              <line x1="106" y1="98" x2="160" y2="98" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
              <circle cx="160" cy="100" r="11" fill="#ef233c" />
              <circle cx="160" cy="84" r="11" fill="#ef233c" stroke="#ffffff" strokeWidth="2.5" />
              <line x1="164" y1="98" x2="204" y2="102" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" />
            </g>
          </>
        );

      case 'calf_raise':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <rect x="132" y="142" width="56" height="12" rx="3" fill="#71717a" />

            {/* Athlete Rising Onto Tiptoes */}
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 -13; 0 4; 0 -13"
                keyTimes="0; 0.5; 1"
                calcMode="spline"
                keySplines={SMOOTH_SPLINE}
                dur="1.9s"
                repeatCount="indefinite"
              />
              <circle cx="160" cy="44" r="9" fill="#ffffff" />
              <line x1="160" y1="57" x2="160" y2="122" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
              <ellipse cx="155" cy="126" rx="6" ry="11" fill="#ef233c" />
              <line x1="160" y1="122" x2="166" y2="142" stroke="#ef233c" strokeWidth="8" strokeLinecap="round" />
            </g>
          </>
        );

      case 'cardio':
        return (
          <>
            {/* Background dim ECG trace */}
            <polyline
              points="36,96 92,96 110,64 128,128 148,44 168,120 184,82 198,96 284,96"
              fill="none"
              stroke="rgba(239, 35, 60, 0.25)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Animated Sweeping Live Pulse Wave */}
            <polyline
              points="36,96 92,96 110,64 128,128 148,44 168,120 184,82 198,96 284,96"
              fill="none"
              stroke="#ef233c"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="120 260"
            >
              <animate
                attributeName="stroke-dashoffset"
                values="380;0"
                dur="1.6s"
                repeatCount="indefinite"
              />
            </polyline>
            <circle cx="148" cy="44" r="5.5" fill="#ffffff">
              <animate attributeName="r" values="4;7;4" dur="0.9s" repeatCount="indefinite" />
            </circle>
          </>
        );

      case 'mobility':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <circle cx="160" cy="54" r="10" fill="#ffffff" />
            <line x1="160" y1="68" x2="160" y2="112" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 -5; 0 6; 0 -5"
                dur="2.8s"
                repeatCount="indefinite"
              />
              <path d="M122 52 Q160 30 198 52" stroke="#ef233c" strokeWidth="6" strokeLinecap="round" fill="none" />
            </g>
            <line x1="154" y1="112" x2="138" y2="150" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="166" y1="112" x2="182" y2="150" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
          </>
        );
    }
  };

  return (
    <div
      className={`exercise-visual-frame ${
        compact ? 'visual-frame-compact' : ''
      }`}
    >
      {!compact && (
        <div className="visual-top-tags">
          <span className="visual-muscle-tag">{spec.muscleTag}</span>
          <div className="visual-right-controls">
            <span className="visual-equip-tag">{spec.equipmentTag}</span>
            <button
              type="button"
              className="motion-toggle-chip"
              onClick={toggleMotion}
              title={paused ? 'Play movement motion' : 'Pause movement motion'}
            >
              {paused ? <Play size={10} /> : <Pause size={10} />}
              <span>{paused ? 'PLAY' : 'LIVE'}</span>
            </button>
          </div>
        </div>
      )}

      <svg
        ref={svgRef}
        viewBox="0 0 320 172"
        className="exercise-visual-svg"
        role="img"
        aria-label={`${exerciseName} animated movement guide`}
      >
        <defs>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(239, 35, 60, 0.24)" />
            <stop offset="100%" stopColor="rgba(7, 7, 8, 0)" />
          </radialGradient>
        </defs>
        <circle cx="160" cy="92" r="78" fill={`url(#${glowId})`} />
        {renderArtwork()}
      </svg>
    </div>
  );
};
