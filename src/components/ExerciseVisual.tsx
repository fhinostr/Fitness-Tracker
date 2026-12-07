import React from 'react';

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

  if (n.includes('incline') && n.includes('curl')) {
    return { kind: 'bicep_curl', muscleTag: 'BICEPS · BRACHIALIS', equipmentTag: 'INCLINE BENCH + DB' };
  }
  if (n.includes('curl') && n.includes('hamstring')) {
    return { kind: 'hamstring_curl', muscleTag: 'HAMSTRINGS', equipmentTag: 'LYING CURL MACHINE' };
  }
  if (n.includes('curl')) {
    return { kind: 'bicep_curl', muscleTag: 'BICEPS · FOREARMS', equipmentTag: 'DUMBBELLS' };
  }
  if (n.includes('incline')) {
    return { kind: 'incline_press', muscleTag: 'UPPER CHEST · DELTS', equipmentTag: '30° INCLINE + DB/MACHINE' };
  }
  if (n.includes('overhead') && n.includes('tricep')) {
    return { kind: 'tricep_ext', muscleTag: 'TRICEPS LONG HEAD', equipmentTag: 'CABLE ROPE' };
  }
  if (n.includes('pushdown') || n.includes('tricep')) {
    return { kind: 'tricep_ext', muscleTag: 'TRICEPS', equipmentTag: 'CABLE STATION' };
  }
  if (n.includes('overhead press')) {
    return { kind: 'overhead_press', muscleTag: 'SHOULDERS · TRICEPS', equipmentTag: 'SEATED DUMBBELLS' };
  }
  if (n.includes('lateral raise')) {
    return { kind: 'lateral_raise', muscleTag: 'SIDE DELTS', equipmentTag: 'DUMBBELLS' };
  }
  if (n.includes('face pull') || n.includes('rear delt')) {
    return { kind: 'face_pull', muscleTag: 'REAR DELTS · ROTATOR CUFF', equipmentTag: 'HIGH CABLE ROPE' };
  }
  if (n.includes('flies') || n.includes('fly')) {
    return { kind: 'chest_fly', muscleTag: 'MID CHEST', equipmentTag: 'CABLE / DUMBBELL' };
  }
  if (n.includes('pull-up') || n.includes('pullup')) {
    return { kind: 'pullup', muscleTag: 'LATS · UPPER BACK', equipmentTag: 'PULL-UP BAR' };
  }
  if (n.includes('pulldown')) {
    return { kind: 'lat_pulldown', muscleTag: 'LATS', equipmentTag: 'LAT PULLDOWN CABLE' };
  }
  if (n.includes('row')) {
    return { kind: 'horizontal_row', muscleTag: 'MID BACK · LATS', equipmentTag: 'ROW STATION / BARBELL' };
  }
  if (n.includes('leg extension')) {
    return { kind: 'leg_extension', muscleTag: 'QUADS', equipmentTag: 'EXTENSION MACHINE' };
  }
  if (n.includes('bulgarian') || n.includes('lunge')) {
    return { kind: 'split_squat', muscleTag: 'QUADS · GLUTES', equipmentTag: 'SPLIT SQUAT SETUP' };
  }
  if (n.includes('hack squat') || n.includes('regular squat')) {
    return { kind: 'hack_squat', muscleTag: 'QUADS · GLUTES', equipmentTag: 'HACK / SMITH MACHINE' };
  }
  if (n.includes('glute bridge')) {
    return { kind: 'glute_bridge', muscleTag: 'GLUTES · POSTERIOR', equipmentTag: 'GLUTE BRIDGE MACHINE' };
  }
  if (n.includes('calf')) {
    return { kind: 'calf_raise', muscleTag: 'CALVES', equipmentTag: 'CALF MACHINE' };
  }
  if (
    n.includes('zone 2') ||
    n.includes('hiit') ||
    n.includes('vo2') ||
    n.includes('cardio') ||
    n.includes('spin')
  ) {
    return { kind: 'cardio', muscleTag: 'AEROBIC ENGINE', equipmentTag: 'STEPPER / BIKE / RUN' };
  }
  if (
    n.includes('mobility') ||
    n.includes('rest') ||
    n.includes('recovery') ||
    n.includes('walk')
  ) {
    if (n.includes('bench warm-up') || n.includes('1rm warm-up')) {
      return { kind: 'flat_bench', muscleTag: 'CHEST · TRICEPS · CUFF', equipmentTag: 'FLAT BENCH + BARBELL' };
    }
    return { kind: 'mobility', muscleTag: 'RECOVERY & MOBILITY', equipmentTag: 'BODYWEIGHT' };
  }
  // Bench press, close-grip bench, paused bench, speed bench, 1RM attempts
  return {
    kind: 'flat_bench',
    muscleTag: n.includes('close-grip') ? 'TRICEPS · CHEST' : 'CHEST · FRONT DELTS · TRICEPS',
    equipmentTag: 'FLAT BENCH + BARBELL',
  };
}

interface ExerciseVisualProps {
  exerciseName: string;
}

export const ExerciseVisual: React.FC<ExerciseVisualProps> = ({
  exerciseName,
}) => {
  const spec = detectVisualSpec(exerciseName);

  const renderArtwork = () => {
    switch (spec.kind) {
      case 'flat_bench':
        return (
          <>
            {/* Floor & Rack Uprights */}
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <line x1="94" y1="54" x2="94" y2="154" stroke="#52525b" strokeWidth="5" strokeLinecap="round" />
            {/* Bench Pad & Legs */}
            <rect x="78" y="114" width="136" height="10" rx="4" fill="#d4d4d8" />
            <line x1="98" y1="124" x2="98" y2="154" stroke="#71717a" strokeWidth="5" />
            <line x1="194" y1="124" x2="194" y2="154" stroke="#71717a" strokeWidth="5" />
            {/* Athlete Body on Bench */}
            <circle cx="96" cy="103" r="10" fill="#ffffff" />
            {/* Arch + Glowing Red Chest */}
            <path d="M108 106 Q138 94 174 108" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" fill="none" />
            <ellipse cx="128" cy="99" rx="18" ry="8" fill="#ef233c" />
            {/* Legs planted for leg drive */}
            <path d="M174 109 L212 114 L224 150" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            {/* Arms pressing straight up */}
            <line x1="122" y1="98" x2="122" y2="58" stroke="#ef233c" strokeWidth="8" strokeLinecap="round" />
            {/* Barbell & Red Bumper Plates */}
            <line x1="86" y1="56" x2="158" y2="56" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
            <rect x="116" y="38" width="12" height="36" rx="3" fill="#ef233c" stroke="#ffffff" strokeWidth="1.5" />
            {/* Vertical Force Vector Arrow */}
            <path d="M152 88 L152 44 M145 52 L152 43 L159 52" stroke="#ef233c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </>
        );

      case 'incline_press':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            {/* 30-deg Incline Bench */}
            <line x1="94" y1="78" x2="158" y2="126" stroke="#d4d4d8" strokeWidth="9" strokeLinecap="round" />
            <line x1="158" y1="126" x2="196" y2="118" stroke="#d4d4d8" strokeWidth="9" strokeLinecap="round" />
            <line x1="126" y1="104" x2="114" y2="154" stroke="#71717a" strokeWidth="5" />
            <line x1="176" y1="124" x2="184" y2="154" stroke="#71717a" strokeWidth="5" />
            {/* Athlete */}
            <circle cx="106" cy="68" r="10" fill="#ffffff" />
            <line x1="116" y1="78" x2="160" y2="115" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
            <ellipse cx="132" cy="86" rx="14" ry="8" transform="rotate(34 132 86)" fill="#ef233c" />
            <path d="M160 115 L198 112 L212 150" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            {/* Pressing Arm + Dumbbell */}
            <line x1="130" y1="84" x2="142" y2="44" stroke="#ef233c" strokeWidth="8" strokeLinecap="round" />
            <rect x="128" y="38" width="28" height="9" rx="3" fill="#ffffff" />
            <rect x="126" y="34" width="7" height="17" rx="2" fill="#ef233c" />
            <rect x="151" y="34" width="7" height="17" rx="2" fill="#ef233c" />
            <path d="M172 78 L172 38 M165 46 L172 37 L179 46" stroke="#ef233c" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        );

      case 'overhead_press':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <circle cx="160" cy="66" r="10" fill="#ffffff" />
            <line x1="160" y1="80" x2="160" y2="122" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" />
            {/* Glowing Delts */}
            <circle cx="142" cy="82" r="8" fill="#ef233c" />
            <circle cx="178" cy="82" r="8" fill="#ef233c" />
            {/* Arms Overhead */}
            <path d="M142 82 L126 64 L128 38" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M178 82 L194 64 L192 38" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            {/* Dumbbells */}
            <rect x="114" y="32" width="28" height="8" rx="2" fill="#ef233c" />
            <rect x="178" y="32" width="28" height="8" rx="2" fill="#ef233c" />
            {/* Seated Base */}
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
            {/* Arms Abducted Outward */}
            <line x1="144" y1="66" x2="98" y2="62" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
            <line x1="176" y1="66" x2="222" y2="62" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
            <rect x="86" y="56" width="16" height="11" rx="3" fill="#ef233c" />
            <rect x="218" y="56" width="16" height="11" rx="3" fill="#ef233c" />
            {/* Arc Arrows */}
            <path d="M108 96 Q96 78 102 68" stroke="#ef233c" strokeWidth="2.5" strokeDasharray="4 3" fill="none" />
            <path d="M212 96 Q224 78 218 68" stroke="#ef233c" strokeWidth="2.5" strokeDasharray="4 3" fill="none" />
            <line x1="153" y1="108" x2="144" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="167" y1="108" x2="176" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
          </>
        );

      case 'face_pull':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            {/* Cable Tower */}
            <line x1="76" y1="28" x2="76" y2="154" stroke="#71717a" strokeWidth="7" strokeLinecap="round" />
            <circle cx="82" cy="54" r="6" fill="#ef233c" />
            {/* Cable Line to Face */}
            <line x1="86" y1="54" x2="180" y2="56" stroke="#a1a1aa" strokeWidth="2.5" />
            {/* Athlete leaning slightly back */}
            <circle cx="198" cy="52" r="10" fill="#ffffff" />
            <line x1="198" y1="66" x2="206" y2="110" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
            <circle cx="194" cy="70" r="8" fill="#ef233c" />
            <path d="M196 70 L176 68 L180 56" stroke="#ef233c" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <line x1="202" y1="110" x2="186" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="210" y1="110" x2="222" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <path d="M132 44 L158 44 M151 39 L159 44 L151 49" stroke="#ef233c" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </>
        );

      case 'tricep_ext':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <line x1="92" y1="28" x2="92" y2="154" stroke="#71717a" strokeWidth="7" strokeLinecap="round" />
            <circle cx="98" cy="38" r="5" fill="#ef233c" />
            <line x1="102" y1="38" x2="156" y2="86" stroke="#a1a1aa" strokeWidth="2.5" />
            {/* Athlete */}
            <circle cx="176" cy="50" r="10" fill="#ffffff" />
            <line x1="176" y1="64" x2="176" y2="110" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
            {/* Upper Arm Locked + Red Tricep + Extending Forearm */}
            <line x1="172" y1="68" x2="168" y2="92" stroke="#ef233c" strokeWidth="9" strokeLinecap="round" />
            <line x1="168" y1="92" x2="154" y2="112" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
            <line x1="171" y1="110" x2="164" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="181" y1="110" x2="188" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <path d="M144 88 L136 112 M132 105 L136 113 L143 108" stroke="#ef233c" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </>
        );

      case 'chest_fly':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <line x1="68" y1="36" x2="68" y2="154" stroke="#52525b" strokeWidth="6" />
            <line x1="252" y1="36" x2="252" y2="154" stroke="#52525b" strokeWidth="6" />
            <line x1="68" y1="70" x2="132" y2="86" stroke="#a1a1aa" strokeWidth="2" />
            <line x1="252" y1="70" x2="188" y2="86" stroke="#a1a1aa" strokeWidth="2" />
            <circle cx="160" cy="50" r="10" fill="#ffffff" />
            <rect x="148" y="64" width="24" height="44" rx="8" fill="#ffffff" />
            {/* Glowing Red Pecs */}
            <rect x="150" y="68" width="20" height="16" rx="4" fill="#ef233c" />
            <path d="M148 72 Q132 80 132 86" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
            <path d="M172 72 Q188 80 188 86" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
            <line x1="154" y1="108" x2="148" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="166" y1="108" x2="172" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
          </>
        );

      case 'pullup':
        return (
          <>
            {/* Pull-up Frame & Bar */}
            <line x1="86" y1="26" x2="86" y2="154" stroke="#52525b" strokeWidth="6" />
            <line x1="234" y1="26" x2="234" y2="154" stroke="#52525b" strokeWidth="6" />
            <line x1="76" y1="32" x2="244" y2="32" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
            {/* Athlete pulling chin over bar */}
            <circle cx="160" cy="48" r="10" fill="#ffffff" />
            <path d="M146 64 L174 64 L168 106 L152 106 Z" fill="#ef233c" />
            <path d="M146 66 L124 52 L120 32" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M174 66 L196 52 L200 32" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M155 106 L152 138 L160 146 M165 106 L168 138" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M214 96 L214 58 M208 66 L214 57 L220 66" stroke="#ef233c" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        );

      case 'lat_pulldown':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <line x1="110" y1="22" x2="110" y2="154" stroke="#52525b" strokeWidth="6" />
            <line x1="110" y1="24" x2="166" y2="24" stroke="#71717a" strokeWidth="6" />
            <line x1="166" y1="24" x2="166" y2="48" stroke="#a1a1aa" strokeWidth="2.5" />
            <line x1="134" y1="48" x2="198" y2="48" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
            {/* Seated Athlete */}
            <circle cx="166" cy="64" r="9" fill="#ffffff" />
            <path d="M154 76 L178 76 L173 116 L159 116 Z" fill="#ef233c" />
            <path d="M154 78 L138 66 L138 48" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
            <path d="M178 78 L194 66 L194 48" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
            <rect x="148" y="118" width="36" height="8" rx="3" fill="#71717a" />
            <line x1="166" y1="126" x2="166" y2="154" stroke="#52525b" strokeWidth="5" />
            <path d="M216 44 L216 82 M210 74 L216 83 L222 74" stroke="#ef233c" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        );

      case 'horizontal_row':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            {/* Hinged / Chest-Supported Row Posture */}
            <circle cx="132" cy="58" r="10" fill="#ffffff" />
            <line x1="140" y1="68" x2="182" y2="100" stroke="#ef233c" strokeWidth="14" strokeLinecap="round" />
            <path d="M182 100 L172 150 M186 102 L198 150" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            {/* Arm Driving Elbow Back + Barbell */}
            <path d="M150 76 L166 68 L146 98" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="138" cy="108" r="14" fill="#ef233c" stroke="#ffffff" strokeWidth="2.5" />
            <path d="M114 110 L132 84 M124 85 L133 83 L134 92" stroke="#ef233c" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        );

      case 'bicep_curl':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <circle cx="156" cy="46" r="10" fill="#ffffff" />
            <line x1="156" y1="60" x2="156" y2="108" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" />
            {/* Glowing Bicep + Curled Forearm */}
            <line x1="156" y1="66" x2="156" y2="92" stroke="#ef233c" strokeWidth="9" strokeLinecap="round" />
            <line x1="156" y1="92" x2="132" y2="72" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
            <rect x="120" y="64" width="20" height="10" rx="3" fill="#ef233c" stroke="#ffffff" strokeWidth="1.5" />
            <path d="M120 102 Q112 82 122 68" stroke="#ef233c" strokeWidth="2.5" strokeDasharray="4 3" fill="none" />
            <line x1="151" y1="108" x2="144" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="161" y1="108" x2="168" y2="152" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
          </>
        );

      case 'hamstring_curl':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            {/* Lying Curl Bench */}
            <line x1="76" y1="112" x2="196" y2="118" stroke="#71717a" strokeWidth="9" strokeLinecap="round" />
            <line x1="96" y1="115" x2="96" y2="154" stroke="#52525b" strokeWidth="5" />
            <line x1="180" y1="118" x2="180" y2="154" stroke="#52525b" strokeWidth="5" />
            {/* Athlete Lying Prone */}
            <circle cx="84" cy="96" r="9" fill="#ffffff" />
            <line x1="96" y1="102" x2="154" y2="106" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
            {/* Glowing Red Hamstring + Curled Lower Leg */}
            <line x1="154" y1="106" x2="196" y2="108" stroke="#ef233c" strokeWidth="11" strokeLinecap="round" />
            <line x1="196" y1="108" x2="182" y2="68" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <circle cx="182" cy="68" r="6" fill="#ef233c" />
            <path d="M218 98 Q214 72 194 64" stroke="#ef233c" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        );

      case 'leg_extension':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            {/* Seat & Backrest */}
            <line x1="116" y1="58" x2="126" y2="112" stroke="#71717a" strokeWidth="8" strokeLinecap="round" />
            <line x1="126" y1="112" x2="168" y2="112" stroke="#71717a" strokeWidth="8" strokeLinecap="round" />
            <line x1="146" y1="112" x2="146" y2="154" stroke="#52525b" strokeWidth="5" />
            {/* Athlete Seated */}
            <circle cx="132" cy="50" r="9" fill="#ffffff" />
            <line x1="134" y1="62" x2="140" y2="102" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
            {/* Glowing Red Quads + Extended Shins */}
            <line x1="140" y1="102" x2="182" y2="102" stroke="#ef233c" strokeWidth="12" strokeLinecap="round" />
            <line x1="182" y1="102" x2="226" y2="94" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <circle cx="222" cy="95" r="6" fill="#ef233c" />
            <path d="M204 132 Q226 116 230 98" stroke="#ef233c" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        );

      case 'hack_squat':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            {/* Angled Hack Squat Sled Rail & Footplate */}
            <line x1="88" y1="42" x2="196" y2="150" stroke="#52525b" strokeWidth="6" />
            <line x1="186" y1="150" x2="222" y2="124" stroke="#d4d4d8" strokeWidth="6" strokeLinecap="round" />
            {/* Athlete in Squat Position Against Pad */}
            <circle cx="116" cy="56" r="9" fill="#ffffff" />
            <line x1="122" y1="66" x2="150" y2="96" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
            {/* Glowing Red Quads & Glutes */}
            <line x1="150" y1="96" x2="182" y2="86" stroke="#ef233c" strokeWidth="11" strokeLinecap="round" />
            <line x1="182" y1="86" x2="202" y2="132" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <rect x="96" y="42" width="12" height="28" rx="3" transform="rotate(-45 96 42)" fill="#ef233c" />
            <path d="M158 58 L136 36 M136 45 L135 35 L145 36" stroke="#ef233c" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        );

      case 'split_squat':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            {/* Rear Foot Bench */}
            <rect x="198" y="118" width="44" height="10" rx="3" fill="#71717a" />
            <line x1="210" y1="128" x2="210" y2="154" stroke="#52525b" strokeWidth="5" />
            <line x1="232" y1="128" x2="232" y2="154" stroke="#52525b" strokeWidth="5" />
            {/* Athlete in Bulgarian Split Squat */}
            <circle cx="144" cy="48" r="10" fill="#ffffff" />
            <line x1="144" y1="62" x2="148" y2="104" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
            {/* Front Quad/Glute Red */}
            <path d="M148 104 L116 112 L116 150" stroke="#ef233c" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            {/* Rear Leg Elevated */}
            <path d="M148 104 L176 134 L206 118" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <rect x="138" y="96" width="16" height="10" rx="2" fill="#ef233c" stroke="#ffffff" strokeWidth="1.5" />
          </>
        );

      case 'glute_bridge':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            {/* Upper Back Support Bench */}
            <rect x="74" y="106" width="38" height="48" rx="5" fill="#52525b" />
            {/* Athlete at Full Hip Extension */}
            <circle cx="96" cy="90" r="9" fill="#ffffff" />
            <line x1="106" y1="98" x2="160" y2="98" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
            {/* Glowing Glutes + Barbell Pad on Hips */}
            <circle cx="160" cy="100" r="11" fill="#ef233c" />
            <circle cx="160" cy="84" r="11" fill="#ef233c" stroke="#ffffff" strokeWidth="2.5" />
            <path d="M164 98 L206 100 L206 150" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M160 64 L160 40 M153 47 L160 39 L167 47" stroke="#ef233c" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        );

      case 'calf_raise':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <rect x="132" y="142" width="56" height="12" rx="3" fill="#71717a" />
            <circle cx="160" cy="40" r="9" fill="#ffffff" />
            <line x1="160" y1="53" x2="160" y2="96" stroke="#ffffff" strokeWidth="13" strokeLinecap="round" />
            <line x1="160" y1="96" x2="160" y2="118" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" />
            {/* Glowing Red Calves on Tiptrack */}
            <ellipse cx="155" cy="124" rx="6" ry="11" fill="#ef233c" />
            <line x1="160" y1="118" x2="166" y2="142" stroke="#ef233c" strokeWidth="8" strokeLinecap="round" />
            <path d="M192 138 L192 104 M186 111 L192 103 L198 111" stroke="#ef233c" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        );

      case 'cardio':
        return (
          <>
            {/* Heart Rate Pulse Wave in Red & White */}
            <polyline
              points="42,96 92,96 110,64 128,128 148,46 168,118 184,82 198,96 278,96"
              fill="none"
              stroke="#ef233c"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="148" cy="46" r="5" fill="#ffffff" />
          </>
        );

      case 'mobility':
        return (
          <>
            <line x1="36" y1="154" x2="284" y2="154" stroke="#27272a" strokeWidth="3" />
            <circle cx="160" cy="54" r="10" fill="#ffffff" />
            <line x1="160" y1="68" x2="160" y2="112" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
            <path d="M122 52 Q160 32 198 52" stroke="#ef233c" strokeWidth="6" strokeLinecap="round" fill="none" />
            <line x1="154" y1="112" x2="138" y2="150" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
            <line x1="166" y1="112" x2="182" y2="150" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
          </>
        );
    }
  };

  return (
    <div className="exercise-visual-frame">
      <div className="visual-top-tags">
        <span className="visual-muscle-tag">{spec.muscleTag}</span>
        <span className="visual-equip-tag">{spec.equipmentTag}</span>
      </div>
      <svg
        viewBox="0 0 320 172"
        className="exercise-visual-svg"
        role="img"
        aria-label={`${exerciseName} movement guide`}
      >
        <defs>
          <radialGradient id="redGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(239, 35, 60, 0.22)" />
            <stop offset="100%" stopColor="rgba(7, 7, 8, 0)" />
          </radialGradient>
        </defs>
        <circle cx="160" cy="92" r="78" fill="url(#redGlow)" />
        {renderArtwork()}
      </svg>
    </div>
  );
};
