import type { Routine, RoutineId } from '../types'

const RED_DEFAULT = [
  { name: 'Gentle stretching', prescription: '5 minutes', tags: ['mobility'] as const },
  { name: 'Wall push-ups', prescription: '5 reps', tags: ['shoulders'] as const },
  { name: 'Glute bridges', prescription: '10 reps', tags: ['glutes'] as const },
]

export const ROUTINES: Record<RoutineId, Routine> = {
  'daily-min': {
    id: 'daily-min',
    name: 'Daily Minimum',
    purpose: 'Stay connected to your body even on stupid days',
    why: 'This is not about training hard. It is about preventing total disconnection.',
    warmup: [],
    main: {
      green: [
        { name: 'Gentle neck & shoulder rolls', prescription: '5–8 reps each direction', tags: ['mobility', 'posture'] },
        { name: 'Arm circles', prescription: '10 reps forward, 10 backward', tags: ['shoulders', 'mobility'] },
        { name: 'Cat-cow', prescription: '8–10 slow breaths', tags: ['mobility'] },
        { name: 'Seated or standing forward fold', prescription: 'Hold 30–45 sec', tags: ['mobility'] },
        { name: 'Hip circles', prescription: '8 each direction', tags: ['mobility'] },
        { name: 'Glute bridges', prescription: '10 reps', tags: ['glutes', 'core'] },
        { name: 'Wall push-ups or incline push-ups', prescription: '5–10 reps', tags: ['shoulders', 'posture'] },
        { name: 'Bodyweight squats', prescription: '8–10 reps to comfortable depth', tags: ['glutes'] },
        { name: 'Dead bug or crunches', prescription: '8–12 reps', tags: ['core'] },
        { name: 'Light calf & hamstring stretch', prescription: 'Hold 30 sec each side', notes: 'Gentle — no overextending', tags: ['mobility'] },
      ],
      yellow: [
        { name: 'Neck & shoulder rolls', prescription: '5 reps each direction', tags: ['mobility'] },
        { name: 'Arm circles', prescription: '10 reps', tags: ['shoulders'] },
        { name: 'Cat-cow', prescription: '5 slow breaths', tags: ['mobility'] },
        { name: 'Hip circles', prescription: '5 each direction', tags: ['mobility'] },
        { name: 'Glute bridges', prescription: '10 reps', tags: ['glutes'] },
        { name: 'Wall push-ups', prescription: '5 reps', tags: ['shoulders'] },
      ],
      red: RED_DEFAULT,
    },
  },

  'day-a': {
    id: 'day-a',
    name: 'Day A — Upper Body & Core',
    purpose: 'Cuter silhouette, more held, goddess shoulders and arms, better posture',
    why: 'Better posture, arm and shoulder definition, chest and back support, more deliberate and pretty presence.',
    warmup: [
      { name: 'Shoulder rolls', prescription: '10 reps forward, 10 backward', tags: ['shoulders', 'posture'] },
      { name: 'Arm circles', prescription: '10 reps each direction', tags: ['shoulders'] },
      { name: 'Chest opener stretch', prescription: 'Hold 20–30 sec', tags: ['posture'] },
      { name: 'Cat-cow', prescription: '8 slow breaths', tags: ['mobility'] },
    ],
    main: {
      green: [
        { name: 'Incline push-ups or wall push-ups', prescription: '2–3 sets of 5–10', tags: ['shoulders', 'posture'] },
        { name: 'Dumbbell row or backpack row', prescription: '2–3 sets of 8–12', notes: 'Hinge at hips, flat back', tags: ['posture', 'shoulders'] },
        { name: 'Overhead dumbbell press', prescription: '2 sets of 8–10', notes: 'Light weight, controlled', tags: ['shoulders'] },
        { name: 'Crunches or dead bugs', prescription: '2–3 sets of 10–15', tags: ['core'] },
        { name: 'Glute bridges', prescription: '2 sets of 10–15', tags: ['glutes'] },
      ],
      yellow: [
        { name: 'Incline push-ups or wall push-ups', prescription: '2 sets of 5–8', tags: ['shoulders', 'posture'] },
        { name: 'Dumbbell row or backpack row', prescription: '2 sets of 8–10', tags: ['posture'] },
        { name: 'Crunches', prescription: '1–2 sets of 10', tags: ['core'] },
      ],
      red: RED_DEFAULT,
    },
    finisher: [
      { name: 'Plank', prescription: '30–60 seconds', notes: 'Skip if you hate it today', tags: ['core'] },
    ],
  },

  'day-b': {
    id: 'day-b',
    name: 'Day B — Lower Body & Glutes',
    purpose: 'Shape, support, movement — with care around your legs and Achilles',
    why: 'Glutes and legs shape a lot. Stronger hips and glutes improve standing and movement. Body payoff without insane cardio or impact.',
    warmup: [
      { name: 'Gentle ankle circles', prescription: '8 each direction', notes: 'Easy, no forcing', tags: ['mobility'] },
      { name: 'Calf mobility', prescription: '10 slow reps', notes: 'Not aggressive — just gentle movement', tags: ['mobility'] },
      { name: 'Hip circles', prescription: '8 each direction', tags: ['mobility'] },
      { name: 'Bodyweight sit-to-stand', prescription: '8–10 slow reps', tags: ['glutes'] },
    ],
    main: {
      green: [
        { name: 'Chair squats or bodyweight squats', prescription: '2–3 sets of 8–12', tags: ['glutes'] },
        { name: 'Step-ups on a low step', prescription: '2 sets of 8 each side', notes: 'Only if comfortable — skip if knees are unhappy', tags: ['glutes'] },
        { name: 'Glute bridges or hip thrusts', prescription: '2–3 sets of 10–15', tags: ['glutes', 'core'] },
        { name: 'Romanian deadlift (light dumbbells)', prescription: '2 sets of 8–10', notes: 'Light weight, hinge from hips', tags: ['glutes'] },
        { name: 'Side leg raises or clamshells', prescription: '2 sets of 10–15', tags: ['glutes', 'mobility'] },
      ],
      yellow: [
        { name: 'Chair squats or bodyweight squats', prescription: '2 sets of 8', tags: ['glutes'] },
        { name: 'Glute bridges', prescription: '2 sets of 10', tags: ['glutes'] },
        { name: 'Side leg raises', prescription: '1 set of 10 each side', tags: ['glutes'] },
      ],
      red: RED_DEFAULT,
    },
    finisher: [
      { name: 'Gentle calf raises', prescription: '1–2 sets of 10', notes: 'Only if they feel good — controlled, not forced', tags: ['mobility'] },
    ],
  },

  'day-c': {
    id: 'day-c',
    name: 'Day C — Pretty Strong Day',
    purpose: 'A little of everything — lighter, more flowy, all-over shape and vibe',
    why: 'Builds all-over shape. Cohesive, not maximal. A day that feels good to finish.',
    warmup: [
      { name: 'Light stretch and yoga flow', prescription: '5 minutes', tags: ['mobility'] },
    ],
    main: {
      green: [
        { name: 'Push-ups (wall, incline, or floor)', prescription: '2 sets — whatever level feels right', tags: ['shoulders', 'posture'] },
        { name: 'Rows', prescription: '2 sets of 8–10', tags: ['posture', 'shoulders'] },
        { name: 'Squats', prescription: '2 sets of 10', tags: ['glutes'] },
        { name: 'Crunches or dead bugs', prescription: '2 sets of 10–12', tags: ['core'] },
        { name: 'Glute bridges', prescription: '2 sets of 10–15', tags: ['glutes'] },
        { name: 'Light dumbbell curls or lateral raises', prescription: '2 sets of 10', notes: 'Pick whichever sounds more fun', tags: ['shoulders'] },
      ],
      yellow: [
        { name: 'Push-ups (wall or incline)', prescription: '2 sets of 5–8', tags: ['shoulders'] },
        { name: 'Squats', prescription: '2 sets of 8', tags: ['glutes'] },
        { name: 'Glute bridges', prescription: '2 sets of 10', tags: ['glutes'] },
      ],
      red: RED_DEFAULT,
    },
    finisher: [
      { name: 'Stretching or yoga cool-down', prescription: '5–10 minutes', tags: ['mobility'] },
    ],
  },

  'walk-stretch': {
    id: 'walk-stretch',
    name: 'Walk & Stretch',
    purpose: 'More regular movement, less feeling physically parked',
    why: 'Not cardio excellence. Increasing activity and feeling more awake in your body.',
    warmup: [],
    main: {
      green: [
        { name: 'Walk outside', prescription: '10–15 minutes', notes: 'After work, after dinner, around the block — any of it counts', tags: ['mobility'] },
        { name: 'Shoulder and chest stretch', prescription: 'Hold 20–30 sec', tags: ['posture', 'mobility'] },
        { name: 'Hip flexor stretch', prescription: 'Hold 30 sec each side', tags: ['mobility'] },
        { name: 'Hamstring stretch (gentle)', prescription: 'Hold 30 sec', notes: 'Not aggressive', tags: ['mobility'] },
        { name: 'Thoracic twist', prescription: '5 each direction', tags: ['mobility', 'posture'] },
        { name: 'Light calf and ankle mobility', prescription: '10 slow circles each', tags: ['mobility'] },
      ],
      yellow: [
        { name: 'Short walk', prescription: '5–10 minutes', notes: 'Even a lap around something counts', tags: ['mobility'] },
        { name: 'Shoulder stretch', prescription: 'Hold 20 sec', tags: ['posture'] },
        { name: 'Hip stretch', prescription: 'Hold 20 sec each side', tags: ['mobility'] },
      ],
      red: [
        { name: 'Gentle stretching', prescription: '5 minutes — just whatever feels good', tags: ['mobility'] },
        { name: 'Short walk if it sounds okay', prescription: 'Even just outside and back', notes: 'Optional. Truly optional.', tags: ['mobility'] },
      ],
    },
  },

  'rest': {
    id: 'rest',
    name: 'Rest',
    purpose: 'Recovery. This is part of the plan.',
    why: 'A plan that survives reality is better than a plan that only counts in a montage.',
    warmup: [],
    main: {
      green: [
        { name: 'Optional: short walk', prescription: 'If it sounds good', tags: ['mobility'] },
        { name: 'Optional: light stretching', prescription: '5–10 minutes', tags: ['mobility'] },
      ],
      yellow: [
        { name: 'Optional: gentle movement', prescription: 'Whatever sounds nice', tags: ['mobility'] },
      ],
      red: [
        { name: 'Rest', prescription: 'That is the plan today', notes: 'Nothing is required.' },
      ],
    },
  },
}
