import {
  DayWorkout,
  ExercisePrescription,
  ExerciseSubstitution,
} from '../types/workout';

export interface SubstituteOption extends ExerciseSubstitution {
  reason: string;
}

export function getSubstituteOptions(
  exercise: ExercisePrescription
): SubstituteOption[] {
  const n = exercise.name.toLowerCase();

  // Warm-up / mobility / recovery don't typically need lifting swaps, but provide sensible options
  if (exercise.category === 'warmup') {
    return [
      {
        name: 'Cable External Rotations + Push-Up Ramp',
        recommendedWorkingLbs: 15,
        unitHint: 'cable',
        reason: 'Cuff activation when bench is occupied',
      },
      {
        name: 'Dumbbell Bench Warm-Up Ramp',
        recommendedWorkingLbs: 50,
        unitHint: 'each DB',
        reason: 'Smooth unilateral shoulder prep',
      },
    ];
  }

  if (exercise.category === 'recovery') {
    return [
      {
        name: '20-Min Easy Treadmill Walk + Foam Roll',
        recommendedWorkingLbs: null,
        reason: 'Low-impact active blood flow',
      },
      {
        name: 'Thoracic & Hip Mobility Circuit',
        recommendedWorkingLbs: null,
        reason: 'Joint decompression',
      },
    ];
  }

  // Primary Bench slots (keep close specificity, scale recommended weight proportionally to target)
  const baseBenchLbs =
    exercise.sets.find((s) => !s.is_warmup)?.target_weight_lbs ?? 185;

  if (n.includes('paused') && n.includes('bench')) {
    return [
      {
        name: '2s Paused Dumbbell Flat Press',
        recommendedWorkingLbs: Math.round((baseBenchLbs * 0.4) / 5) * 5,
        unitHint: 'each DB',
        reason: 'Deep pec stretch when barbell rack is taken',
      },
      {
        name: 'Spoto Press (1-Inch Off Chest Pause)',
        recommendedWorkingLbs: baseBenchLbs,
        unitHint: 'barbell',
        reason: 'Maximal bottom-end tension & reversal stability',
      },
      {
        name: 'Larsen Paused Bench Press (Feet Up)',
        recommendedWorkingLbs: Math.max(135, baseBenchLbs - 15),
        unitHint: 'barbell',
        reason: 'Pure upper-body pressing control',
      },
    ];
  }

  if (n.includes('speed') && n.includes('bench')) {
    return [
      {
        name: 'Swiss / Football Bar Speed Bench',
        recommendedWorkingLbs: baseBenchLbs,
        unitHint: 'neutral bar',
        reason: 'Neutral-grip shoulder-friendly acceleration',
      },
      {
        name: 'Explosive Dumbbell Flat Bench Press',
        recommendedWorkingLbs: Math.round((baseBenchLbs * 0.42) / 5) * 5,
        unitHint: 'each DB',
        reason: 'Fast concentric rate of force development',
      },
      {
        name: 'Smith Machine Dynamic Speed Press',
        recommendedWorkingLbs: baseBenchLbs + 10,
        unitHint: 'machine',
        reason: 'Max acceleration along fixed bar path',
      },
    ];
  }

  if (n.includes('close-grip')) {
    return [
      {
        name: 'Neutral-Grip Dumbbell Press',
        recommendedWorkingLbs: 65,
        unitHint: 'each DB',
        reason: 'Elbow-friendly triceps lockout overload',
      },
      {
        name: 'Weighted Tricep Dips',
        recommendedWorkingLbs: 25,
        unitHint: '+belt lbs',
        reason: 'Heavy compound triceps & lower chest builder',
      },
      {
        name: 'JM Press / Smith Close-Grip Press',
        recommendedWorkingLbs: 145,
        unitHint: 'barbell',
        reason: 'Direct triceps lockout carryover',
      },
    ];
  }

  if (n.includes('bench') || n.includes('attempt')) {
    return [
      {
        name: 'Dumbbell Flat Bench Press',
        recommendedWorkingLbs: Math.round((baseBenchLbs * 0.42) / 5) * 5,
        unitHint: 'each DB',
        reason: 'Heavy DB press if all flat benches are taken',
      },
      {
        name: 'Plate-Loaded Chest Press Machine',
        recommendedWorkingLbs: baseBenchLbs + 15,
        unitHint: 'total plates',
        reason: 'High-force horizontal press output',
      },
      {
        name: 'Floor Barbell Press',
        recommendedWorkingLbs: Math.max(135, baseBenchLbs - 10),
        unitHint: 'barbell',
        reason: 'Mid-range & triceps lockout overload',
      },
    ];
  }

  // Incline Pressing
  if (n.includes('incline') && n.includes('press')) {
    const isModerate = n.includes('moderate');
    return [
      {
        name: 'Incline Dumbbell Press (30°)',
        recommendedWorkingLbs: isModerate ? 60 : 70,
        unitHint: 'each DB',
        reason: 'Free-weight upper-chest stability',
      },
      {
        name: 'Plate-Loaded Incline Chest Press',
        recommendedWorkingLbs: isModerate ? 150 : 175,
        unitHint: 'machine',
        reason: 'Locked-in upper pec drive without spotter',
      },
      {
        name: 'Smith Machine Incline Press',
        recommendedWorkingLbs: isModerate ? 145 : 165,
        unitHint: 'barbell',
        reason: 'Consistent upper-chest tension curve',
      },
      {
        name: 'Low-to-High Cable Incline Press',
        recommendedWorkingLbs: 55,
        unitHint: 'each side',
        reason: 'Joint-friendly clavicular pec contraction',
      },
    ];
  }

  // Overhead Press
  if (n.includes('overhead press')) {
    return [
      {
        name: 'Machine Shoulder Press',
        recommendedWorkingLbs: 125,
        unitHint: 'machine',
        reason: 'Zero lower-back axial fatigue',
      },
      {
        name: 'Seated Barbell Overhead Press',
        recommendedWorkingLbs: 125,
        unitHint: 'barbell',
        reason: 'Bilateral anterior delt strength',
      },
      {
        name: 'Landmine Single-Arm Press',
        recommendedWorkingLbs: 55,
        unitHint: 'plate load',
        reason: 'Scapula-friendly pressing angle',
      },
    ];
  }

  // Lateral Raises
  if (n.includes('lateral raise')) {
    return [
      {
        name: 'Cable Single-Arm Lateral Raise',
        recommendedWorkingLbs: 20,
        unitHint: 'cable',
        reason: 'Constant tension in stretched bottom position',
      },
      {
        name: 'Machine Lateral Raise',
        recommendedWorkingLbs: 85,
        unitHint: 'machine',
        reason: 'Strict medial delt isolation',
      },
      {
        name: 'Chest-Supported Incline Lateral Raise',
        recommendedWorkingLbs: 20,
        unitHint: 'each DB',
        reason: 'Zero body momentum',
      },
    ];
  }

  // Face Pulls / Rear Delts
  if (n.includes('face pull') || n.includes('rear delt')) {
    return [
      {
        name: 'Reverse Pec-Deck Rear Delt Fly',
        recommendedWorkingLbs: 105,
        unitHint: 'machine',
        reason: 'Locked-in posterior deltoid isolation',
      },
      {
        name: 'Chest-Supported DB Rear Delt Flyes',
        recommendedWorkingLbs: 25,
        unitHint: 'each DB',
        reason: 'No cable station required',
      },
      {
        name: 'Cross-Cable Rear Delt Pulls',
        recommendedWorkingLbs: 25,
        unitHint: 'each cable',
        reason: 'Natural scapular plane alignment',
      },
    ];
  }

  // Chest Flies
  if (n.includes('flies') || n.includes('fly')) {
    return [
      {
        name: 'Pec-Deck Machine Fly',
        recommendedWorkingLbs: 135,
        unitHint: 'machine',
        reason: 'Constant peak-contraction resistance',
      },
      {
        name: 'Seated Cable Chest Flyes',
        recommendedWorkingLbs: 35,
        unitHint: 'each cable',
        reason: 'Smooth stretch & midline squeeze',
      },
      {
        name: 'Flat Bench Dumbbell Flyes',
        recommendedWorkingLbs: 35,
        unitHint: 'each DB',
        reason: 'Deep pec stretch with dumbbells',
      },
    ];
  }

  // Triceps
  if (n.includes('tricep') || n.includes('pushdown')) {
    return [
      {
        name: 'EZ-Bar Skullcrushers',
        recommendedWorkingLbs: 75,
        unitHint: 'EZ-bar',
        reason: 'Heavy long- & medial-head mass builder',
      },
      {
        name: 'Cable Rope Tricep Pushdowns',
        recommendedWorkingLbs: 65,
        unitHint: 'cable',
        reason: 'Crisp lateral-head lockout',
      },
      {
        name: 'Seated Dumbbell Overhead Extension',
        recommendedWorkingLbs: 65,
        unitHint: 'single DB',
        reason: 'Full overhead stretch when cable is busy',
      },
      {
        name: 'Dip Machine Pressdown',
        recommendedWorkingLbs: 165,
        unitHint: 'machine',
        reason: 'Heavy bench lockout carryover',
      },
    ];
  }

  // Pull-Ups
  if (n.includes('pull-up') || n.includes('pullup')) {
    return [
      {
        name: 'Heavy Neutral-Grip Lat Pulldown',
        recommendedWorkingLbs: 165,
        unitHint: 'cable',
        reason: 'Controlled vertical pull without belt setup',
      },
      {
        name: 'Weighted Chin-Ups (Supinated)',
        recommendedWorkingLbs: 25,
        unitHint: '+belt lbs',
        reason: 'Extra bicep & lower-lat recruitment',
      },
      {
        name: 'Plate-Loaded High Row Machine',
        recommendedWorkingLbs: 180,
        unitHint: 'total plates',
        reason: 'Locked-in lat shelf builder',
      },
    ];
  }

  // Lat Pulldown
  if (n.includes('pulldown')) {
    return [
      {
        name: 'Close Neutral-Grip Mag Pulldown',
        recommendedWorkingLbs: 155,
        unitHint: 'cable',
        reason: 'Deep lower-lat stretch & drive',
      },
      {
        name: 'Single-Arm Kneeling Cable Pulldown',
        recommendedWorkingLbs: 75,
        unitHint: 'each side',
        reason: 'Unilateral lat alignment',
      },
      {
        name: 'Assisted / Bodyweight Pull-Ups',
        recommendedWorkingLbs: 0,
        unitHint: 'bodyweight',
        reason: 'Open-chain vertical volume',
      },
    ];
  }

  // Horizontal Rows
  if (n.includes('row')) {
    return [
      {
        name: 'Chest-Supported T-Bar / Machine Row',
        recommendedWorkingLbs: 160,
        unitHint: 'machine',
        reason: 'Zero lower-back fatigue; pure upper-back shelf',
      },
      {
        name: 'Seated Neutral-Grip Cable Row',
        recommendedWorkingLbs: 165,
        unitHint: 'cable',
        reason: 'Constant tension & full scapular protraction',
      },
      {
        name: 'Single-Arm Dumbbell Bench Row',
        recommendedWorkingLbs: 80,
        unitHint: 'each DB',
        reason: 'Heavy unilateral lat thickness',
      },
      {
        name: 'Bent-Over Barbell Pendlay Row',
        recommendedWorkingLbs: 165,
        unitHint: 'barbell',
        reason: 'Explosive upper-back stabilization',
      },
    ];
  }

  // Biceps / Arms
  if (n.includes('curl')) {
    return [
      {
        name: 'EZ-Bar Preacher Curls',
        recommendedWorkingLbs: 70,
        unitHint: 'EZ-bar',
        reason: 'Strict peak bicep tension, zero swing',
      },
      {
        name: 'Standing Dumbbell Hammer Curls',
        recommendedWorkingLbs: 40,
        unitHint: 'each DB',
        reason: 'Brachialis & elbow stability for heavy benching',
      },
      {
        name: 'Bayesian Cable Curls',
        recommendedWorkingLbs: 35,
        unitHint: 'each cable',
        reason: 'Loaded stretch throughout full range',
      },
    ];
  }

  // Hamstring Curls & RDLs
  if (n.includes('hamstring') || n.includes('leg curl') || n.includes('rdl') || n.includes('romanian')) {
    return [
      {
        name: 'Seated Hamstring Curl Machine',
        recommendedWorkingLbs: 130,
        unitHint: 'machine',
        reason: 'Greater lengthened-position hamstring stimulus',
      },
      {
        name: 'Dumbbell Romanian Deadlifts (RDL)',
        recommendedWorkingLbs: 75,
        unitHint: 'each DB',
        reason: 'Free-weight posterior chain stretch',
      },
      {
        name: '45° Back/Glute-Ham Extension',
        recommendedWorkingLbs: 35,
        unitHint: 'plate held',
        reason: 'Spine-friendly posterior pre-exhaust',
      },
    ];
  }

  // Leg Extensions
  if (n.includes('leg extension')) {
    return [
      {
        name: 'Single-Leg Extension Machine',
        recommendedWorkingLbs: 70,
        unitHint: 'each leg',
        reason: 'Fixes left/right quad imbalances',
      },
      {
        name: 'Heel-Elevated Goblet Squat',
        recommendedWorkingLbs: 75,
        unitHint: 'dumbbell',
        reason: 'Quad pre-exhaust when machine is occupied',
      },
      {
        name: 'Sissy Squat / Belt Squat',
        recommendedWorkingLbs: 135,
        unitHint: 'belt load',
        reason: 'Zero spinal compression quad focus',
      },
    ];
  }

  // Hack Squat / Smith Squat
  if (n.includes('hack squat') || n.includes('regular squat')) {
    return [
      {
        name: '45° Leg Press Machine',
        recommendedWorkingLbs: 360,
        unitHint: 'sled plates',
        reason: 'High quad overload with full back support',
      },
      {
        name: 'Pendulum Squat Machine',
        recommendedWorkingLbs: 140,
        unitHint: 'plates',
        reason: 'Deep knee flexion & spine-safe quad drive',
      },
      {
        name: 'Barbell Front / High-Bar Squat',
        recommendedWorkingLbs: 205,
        unitHint: 'barbell',
        reason: 'Free-weight compound leg strength',
      },
    ];
  }

  // Bulgarian Split Squats / Lunges
  if (n.includes('bulgarian') || n.includes('lunge')) {
    return [
      {
        name: 'Dumbbell Walking Lunges',
        recommendedWorkingLbs: 45,
        unitHint: 'each DB',
        reason: 'Dynamic unilateral quad & glute finisher',
      },
      {
        name: 'Single-Leg Press',
        recommendedWorkingLbs: 160,
        unitHint: 'each leg',
        reason: 'Stable unilateral drive without balance fatigue',
      },
      {
        name: 'Goblet Reverse Lunges',
        recommendedWorkingLbs: 65,
        unitHint: 'dumbbell',
        reason: 'Knee-friendly glute & quad control',
      },
    ];
  }

  // Glute Bridge
  if (n.includes('glute bridge')) {
    return [
      {
        name: 'Barbell Hip Thrust',
        recommendedWorkingLbs: 225,
        unitHint: 'barbell',
        reason: 'Direct hip-extension power for bench leg drive',
      },
      {
        name: 'Smith Machine Hip Thrust',
        recommendedWorkingLbs: 215,
        unitHint: 'machine',
        reason: 'Fast setup & locked bar trajectory',
      },
      {
        name: 'Heavy Cable Pull-Throughs',
        recommendedWorkingLbs: 95,
        unitHint: 'cable',
        reason: 'Zero bar pressure on hips',
      },
    ];
  }

  // Calves
  if (n.includes('calf')) {
    return [
      {
        name: 'Leg Press Toe-Press Calf Raises',
        recommendedWorkingLbs: 225,
        unitHint: 'sled',
        reason: 'Straight-knee gastrocnemius stretch',
      },
      {
        name: 'Seated Calf Raise Machine',
        recommendedWorkingLbs: 115,
        unitHint: 'plates',
        reason: 'Deep soleus focus',
      },
      {
        name: 'Smith Machine Standing Calf Raise',
        recommendedWorkingLbs: 155,
        unitHint: 'barbell',
        reason: 'Heavy standing plantarflexion',
      },
    ];
  }

  // Hip Abduction / Glute Kickbacks
  if (n.includes('abduction') || n.includes('kickback')) {
    return [
      {
        name: 'Banded Lateral Monster Walks',
        recommendedWorkingLbs: null,
        unitHint: 'band',
        reason: 'Home / zero-machine glute medius activation',
      },
      {
        name: 'Cable Glute Kickbacks',
        recommendedWorkingLbs: 30,
        unitHint: 'each leg',
        reason: 'Direct glute max isolation',
      },
      {
        name: 'Single-Leg Glute Bridge',
        recommendedWorkingLbs: 35,
        unitHint: 'DB on hip',
        reason: 'Unilateral glute lockout without machines',
      },
    ];
  }

  // Push-ups
  if (n.includes('push-up') || n.includes('pushup')) {
    return [
      {
        name: 'Dumbbell Floor Press',
        recommendedWorkingLbs: 55,
        unitHint: 'each DB',
        reason: 'Heavy dumbbell horizontal press',
      },
      {
        name: 'Incline / Decline Push-Ups',
        recommendedWorkingLbs: null,
        unitHint: 'bodyweight',
        reason: 'Adjust leverage for target rep range',
      },
      {
        name: 'Close-Grip Tempo Push-Ups',
        recommendedWorkingLbs: null,
        unitHint: 'bodyweight',
        reason: 'Triceps & inner-chest overload',
      },
    ];
  }

  return [
    {
      name: 'Machine Equivalent Variation',
      recommendedWorkingLbs: 120,
      unitHint: 'machine',
      reason: 'Controlled resistance alternative',
    },
    {
      name: 'Dumbbell Equivalent Variation',
      recommendedWorkingLbs: 45,
      unitHint: 'each DB',
      reason: 'Free-weight alternative',
    },
  ];
}

const BANK_SUBSTITUTION_CATALOG: ExerciseSubstitution[] = [
  { name: '2s Paused Dumbbell Flat Press', recommendedWorkingLbs: 75, unitHint: 'each DB' },
  { name: 'Spoto Press (1-Inch Off Chest Pause)', recommendedWorkingLbs: 185, unitHint: 'barbell' },
  { name: 'Larsen Paused Bench Press (Feet Up)', recommendedWorkingLbs: 165, unitHint: 'barbell' },
  { name: 'Swiss / Football Bar Speed Bench', recommendedWorkingLbs: 155, unitHint: 'neutral bar' },
  { name: 'Explosive Dumbbell Flat Bench Press', recommendedWorkingLbs: 70, unitHint: 'each DB' },
  { name: 'Smith Machine Dynamic Speed Press', recommendedWorkingLbs: 165, unitHint: 'machine' },
  { name: 'Neutral-Grip Dumbbell Press', recommendedWorkingLbs: 75, unitHint: 'each DB' },
  { name: 'Weighted Tricep Dips', recommendedWorkingLbs: 35, unitHint: 'belt/BW+' },
  { name: 'JM Press / Smith Close-Grip Press', recommendedWorkingLbs: 145, unitHint: 'barbell/smith' },
  { name: 'Dumbbell Flat Bench Press', recommendedWorkingLbs: 75, unitHint: 'each DB' },
  { name: 'Plate-Loaded Chest Press Machine', recommendedWorkingLbs: 180, unitHint: 'total plates' },
  { name: 'Floor Barbell Press', recommendedWorkingLbs: 175, unitHint: 'barbell' },
  { name: 'Incline Dumbbell Press (30°)', recommendedWorkingLbs: 65, unitHint: 'each DB' },
  { name: 'Plate-Loaded Incline Chest Press', recommendedWorkingLbs: 160, unitHint: 'total plates' },
  { name: 'Smith Machine Incline Press', recommendedWorkingLbs: 155, unitHint: 'machine' },
  { name: 'Low-to-High Cable Incline Press', recommendedWorkingLbs: 40, unitHint: 'each side' },
  { name: 'Machine Shoulder Press', recommendedWorkingLbs: 115, unitHint: 'machine' },
  { name: 'Seated Barbell Overhead Press', recommendedWorkingLbs: 115, unitHint: 'barbell' },
  { name: 'Landmine Single-Arm Press', recommendedWorkingLbs: 70, unitHint: 'plate load' },
  { name: 'Cable Single-Arm Lateral Raise', recommendedWorkingLbs: 15, unitHint: 'each side' },
  { name: 'Machine Lateral Raise', recommendedWorkingLbs: 65, unitHint: 'machine' },
  { name: 'Chest-Supported Incline Lateral Raise', recommendedWorkingLbs: 20, unitHint: 'each DB' },
  { name: 'Reverse Pec-Deck Rear Delt Fly', recommendedWorkingLbs: 110, unitHint: 'machine' },
  { name: 'Chest-Supported DB Rear Delt Flyes', recommendedWorkingLbs: 20, unitHint: 'each DB' },
  { name: 'Cross-Cable Rear Delt Pulls', recommendedWorkingLbs: 15, unitHint: 'each side' },
  { name: 'Pec-Deck Machine Fly', recommendedWorkingLbs: 130, unitHint: 'machine' },
  { name: 'Seated Cable Chest Flyes', recommendedWorkingLbs: 35, unitHint: 'each side' },
  { name: 'Flat Bench Dumbbell Flyes', recommendedWorkingLbs: 35, unitHint: 'each DB' },
  { name: 'EZ-Bar Skullcrushers', recommendedWorkingLbs: 75, unitHint: 'EZ-bar' },
  { name: 'Cable Rope Tricep Pushdowns', recommendedWorkingLbs: 60, unitHint: 'cable' },
  { name: 'Seated Dumbbell Overhead Extension', recommendedWorkingLbs: 55, unitHint: 'dumbbell' },
  { name: 'Dip Machine Pressdown', recommendedWorkingLbs: 150, unitHint: 'machine' },
  { name: 'Heavy Neutral-Grip Lat Pulldown', recommendedWorkingLbs: 150, unitHint: 'cable' },
  { name: 'Weighted Chin-Ups (Supinated)', recommendedWorkingLbs: 25, unitHint: 'belt/BW+' },
  { name: 'Plate-Loaded High Row Machine', recommendedWorkingLbs: 160, unitHint: 'total plates' },
  { name: 'Close Neutral-Grip Mag Pulldown', recommendedWorkingLbs: 140, unitHint: 'cable' },
  { name: 'Single-Arm Kneeling Cable Pulldown', recommendedWorkingLbs: 65, unitHint: 'each side' },
  { name: 'Assisted / Bodyweight Pull-Ups', recommendedWorkingLbs: null, unitHint: 'bodyweight' },
  { name: 'Chest-Supported T-Bar / Machine Row', recommendedWorkingLbs: 115, unitHint: 'plates/machine' },
  { name: 'Seated Neutral-Grip Cable Row', recommendedWorkingLbs: 140, unitHint: 'cable' },
  { name: 'Single-Arm Dumbbell Bench Row', recommendedWorkingLbs: 75, unitHint: 'each DB' },
  { name: 'Bent-Over Barbell Pendlay Row', recommendedWorkingLbs: 155, unitHint: 'barbell' },
  { name: 'EZ-Bar Preacher Curls', recommendedWorkingLbs: 65, unitHint: 'EZ-bar' },
  { name: 'Standing Dumbbell Hammer Curls', recommendedWorkingLbs: 35, unitHint: 'each DB' },
  { name: 'Bayesian Cable Curls', recommendedWorkingLbs: 30, unitHint: 'each side' },
  { name: 'Seated Hamstring Curl Machine', recommendedWorkingLbs: 120, unitHint: 'machine' },
  { name: 'Dumbbell Romanian Deadlifts (RDL)', recommendedWorkingLbs: 75, unitHint: 'each DB' },
  { name: '45° Back/Glute-Ham Extension', recommendedWorkingLbs: 35, unitHint: 'plate held' },
  { name: 'Single-Leg Extension Machine', recommendedWorkingLbs: 65, unitHint: 'each leg' },
  { name: 'Heel-Elevated Goblet Squat', recommendedWorkingLbs: 70, unitHint: 'dumbbell' },
  { name: 'Sissy Squat / Belt Squat', recommendedWorkingLbs: 90, unitHint: 'belt/BW' },
  { name: '45° Leg Press Machine', recommendedWorkingLbs: 360, unitHint: 'sled plates' },
  { name: 'Pendulum Squat Machine', recommendedWorkingLbs: 180, unitHint: 'plates' },
  { name: 'Barbell Front / High-Bar Squat', recommendedWorkingLbs: 185, unitHint: 'barbell' },
  { name: 'Dumbbell Walking Lunges', recommendedWorkingLbs: 45, unitHint: 'each DB' },
  { name: 'Single-Leg Press', recommendedWorkingLbs: 160, unitHint: 'sled plates' },
  { name: 'Goblet Reverse Lunges', recommendedWorkingLbs: 55, unitHint: 'dumbbell' },
  { name: 'Barbell Hip Thrust', recommendedWorkingLbs: 225, unitHint: 'barbell' },
  { name: 'Smith Machine Hip Thrust', recommendedWorkingLbs: 205, unitHint: 'machine' },
  { name: 'Heavy Cable Pull-Throughs', recommendedWorkingLbs: 90, unitHint: 'cable' },
  { name: 'Leg Press Toe-Press Calf Raises', recommendedWorkingLbs: 270, unitHint: 'sled plates' },
  { name: 'Seated Calf Raise Machine', recommendedWorkingLbs: 115, unitHint: 'plates' },
  { name: 'Smith Machine Standing Calf Raise', recommendedWorkingLbs: 185, unitHint: 'machine' },
  { name: 'Banded Lateral Monster Walks', recommendedWorkingLbs: null, unitHint: 'band' },
  { name: 'Cable Glute Kickbacks', recommendedWorkingLbs: 25, unitHint: 'each leg' },
  { name: 'Single-Leg Glute Bridge', recommendedWorkingLbs: null, unitHint: 'bodyweight' },
  { name: 'Dumbbell Floor Press', recommendedWorkingLbs: 70, unitHint: 'each DB' },
  { name: 'Incline / Decline Push-Ups', recommendedWorkingLbs: null, unitHint: 'bodyweight' },
  { name: 'Close-Grip Tempo Push-Ups', recommendedWorkingLbs: null, unitHint: 'bodyweight' },
];

/**
 * Returns the full deduplicated bank of exercises from all program days and substitute variations.
 */
export function getAllExerciseBank(allDays: DayWorkout[]): ExerciseSubstitution[] {
  const map = new Map<string, ExerciseSubstitution>();

  for (const day of allDays) {
    for (const ex of day.exercises) {
      if (ex.category === 'recovery') continue;
      const key = ex.name.trim().toLowerCase();
      if (!map.has(key)) {
        const firstWorking = ex.sets.find((s) => !s.is_warmup) ?? ex.sets[0];
        map.set(key, {
          name: ex.name.trim(),
          recommendedWorkingLbs: firstWorking?.target_weight_lbs ?? null,
        });
      }
    }
  }

  for (const item of BANK_SUBSTITUTION_CATALOG) {
    const key = item.name.trim().toLowerCase();
    if (!map.has(key)) {
      map.set(key, item);
    }
  }

  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}
