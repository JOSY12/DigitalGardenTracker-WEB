import {
  XP_LEVELS,
  POMO_OPTS,
  SEED_HABITS,
  SEED_HISTORY
} from '../data/original.js'

export const STORAGE_KEY = 'digital-garden:v2'
export const clamp = (value, min = 0, max = 100) =>
  Math.min(max, Math.max(min, Number(value) || 0))
export const uid = () =>
  globalThis.crypto?.randomUUID?.() ||
  Math.random().toString(36).slice(2) + Date.now().toString(36)
export const dateKey = (value = Date.now()) => {
  const d = new Date(value)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0')
  ].join('-')
}
export const dateFromKey = (key) => new Date(key + 'T12:00:00')
export const shiftDate = (key, amount) => {
  const d = dateFromKey(key)
  d.setDate(d.getDate() + amount)
  return dateKey(d)
}
export const daysBetween = (a, b) =>
  Math.round(
    (Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000
  )
export const weekStart = (key) =>
  shiftDate(key, -((dateFromKey(key).getDay() + 6) % 7))
export const validDate = (value) =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  dateKey(dateFromKey(value)) === value
export const getLevel = (xp) => {
  const level = XP_LEVELS.find((entry) => xp < entry.max) || XP_LEVELS.at(-1)
  return {
    ...level,
    pct:
      level.max === Infinity
        ? 100
        : clamp(((xp - level.min) / (level.max - level.min)) * 100),
    next: level.max === Infinity ? 0 : level.max - xp
  }
}
export const isScheduled = (habit, key) => {
  if (habit.paused) return false
  const day = (dateFromKey(key).getDay() + 6) % 7
  if (habit.scheduleDays?.length) return habit.scheduleDays.includes(day)
  if (habit.frequency === 'weekdays') return day < 5
  if (habit.frequency === 'weekends') return day >= 5
  if (habit.frequency === 'weekly')
    return !(habit.completedDates || []).some(
      (date) => weekStart(date) === weekStart(key) && date < key
    )
  return true
}
export const isWatered = (habit, key) =>
  (habit.completedDates || []).includes(key)
export const isDue = (habit, key) =>
  isScheduled(habit, key) && !isWatered(habit, key)
export const getEcosystem = (state) => {
  const level = getLevel(state.totalXP).level
  const scores = [
    ...state.habits
      .filter((h) => !h.paused || level < 8)
      .map((h) => (h.paused ? h.health * 0.5 : h.health)),
    ...state.history.map((h) =>
      h.finalStatus === 'harvested'
        ? 100
        : h.finalStatus === 'completed'
          ? 75
          : 8
    )
  ]
  return scores.length
    ? Math.round(scores.reduce((sum, n) => sum + n, 0) / scores.length)
    : 50
}
export const rewardMultiplier = (state) =>
  getLevel(state.totalXP).level >= 10 ? 1.5 : 1
export const waterReward = (state, habit) => {
  const level = getLevel(state.totalXP).level
  const nextStreak = habit.streak + 1
  return {
    growth: Math.round(
      ((level >= 4 ? 14 : 12) *
        (habit.boostDate === state.lastReconciled ? 2 : 1) +
        (level >= 7 && nextStreak % 3 === 0 ? 3 : 0)) *
        rewardMultiplier(state)
    ),
    xp: Math.round(
      (10 + (nextStreak === 5 ? 20 : nextStreak === 10 ? 50 : 0)) *
        rewardMultiplier(state)
    )
  }
}
export const maxSubtasks = (state) =>
  getLevel(state.totalXP).level >= 2 ? 5 : 4
const safeInt = (value, fallback = 0) =>
  Number.isFinite(Number(value))
    ? Math.max(0, Math.floor(Number(value)))
    : fallback
const categories = new Set([
  'fitness',
  'learning',
  'mindfulness',
  'nutrition',
  'creativity',
  'social',
  'custom'
])
const frequencies = new Set(['daily', 'weekly', 'weekdays', 'weekends'])
export const normalizeHabit = (input, now = Date.now()) => {
  const today = dateKey(now)
  const completedDates = [
    ...new Set(
      (Array.isArray(input.completedDates)
        ? input.completedDates
        : input.completedToday
          ? [today]
          : []
      ).filter(validDate)
    )
  ].sort()
  return {
    id: String(input.id || uid()),
    title: String(input.title || '')
      .trim()
      .slice(0, 100),
    description: String(input.description || '').slice(0, 500),
    category: categories.has(input.category) ? input.category : 'custom',
    frequency: frequencies.has(input.frequency) ? input.frequency : 'daily',
    health: clamp(input.health ?? 20),
    streak: safeInt(input.streak),
    missedDays: safeInt(input.missedDays),
    totalDays: safeInt(input.totalDays),
    completedDays: safeInt(input.completedDays),
    createdAt: Number.isFinite(input.createdAt) ? input.createdAt : now,
    paused: Boolean(input.paused),
    completedDates,
    completedToday: completedDates.includes(today),
    scheduleDays: [
      ...new Set(
        (Array.isArray(input.scheduleDays) ? input.scheduleDays : []).filter(
          (day) => Number.isInteger(day) && day >= 0 && day < 7
        )
      )
    ],
    pomoDuration: POMO_OPTS.some((option) => option.min === input.pomoDuration)
      ? input.pomoDuration
      : 25,
    boostDate: validDate(input.boostDate)
      ? input.boostDate
      : input.pomodoroBoost
        ? today
        : null,
    lastEvaluated: validDate(input.lastEvaluated) ? input.lastEvaluated : today,
    subtasks: (Array.isArray(input.subtasks) ? input.subtasks : [])
      .slice(0, 5)
      .map((sub) => ({
        id: String(sub.id || uid()),
        text: String(sub.text || '')
          .trim()
          .slice(0, 160),
        done: Boolean(sub.done),
        rewarded: Boolean(sub.rewarded ?? sub.done)
      }))
      .filter((sub) => sub.text)
  }
}
export const createInitialState = (now = Date.now(), empty = false) => ({
  version: 2,
  habits: empty ? [] : SEED_HABITS.map((h) => normalizeHabit(h, now)),
  history: empty ? [] : SEED_HISTORY.map((h) => ({ ...h })),
  totalXP: empty ? 0 : SEED_HISTORY.reduce((sum, h) => sum + h.xp, 0),
  theme: 'light',
  lang: 'es',
  tutorialSeen: false,
  demo: !empty,
  activity: [],
  timer: null,
  lastReconciled: dateKey(now),
  storageError: null
})
export const normalizeState = (input, now = Date.now()) => {
  if (
    !input ||
    typeof input !== 'object' ||
    !Array.isArray(input.habits) ||
    !Array.isArray(input.history)
  )
    throw new Error('invalid-backup')
  if (input.version !== undefined && input.version !== 2)
    throw new Error('invalid-backup')
  if (input.habits.length > 500 || input.history.length > 5000)
    throw new Error('invalid-backup')
  const habits = input.habits.map((habit) => {
    if (!habit || typeof habit.title !== 'string' || !habit.title.trim())
      throw new Error('invalid-backup')
    return normalizeHabit(habit, now)
  })
  if (new Set(habits.map((h) => h.id)).size !== habits.length)
    throw new Error('invalid-backup')
  const history = input.history.map((h) => {
    if (
      !h ||
      typeof h.title !== 'string' ||
      !['harvested', 'completed', 'abandoned'].includes(h.finalStatus)
    )
      throw new Error('invalid-backup')
    return {
      ...normalizeHabit(h, now),
      finalStatus: h.finalStatus,
      archivedAt: Number(h.archivedAt) || now,
      xp: safeInt(h.xp)
    }
  })
  let timer = null
  if (
    input.timer &&
    habits.some((h) => h.id === input.timer.habitId) &&
    ['running', 'paused', 'complete'].includes(input.timer.status)
  ) {
    const duration = POMO_OPTS.some((o) => o.min === input.timer.duration)
      ? input.timer.duration
      : 25
    timer = {
      id: String(input.timer.id || uid()),
      habitId: input.timer.habitId,
      duration,
      status: input.timer.status,
      remaining: clamp(input.timer.remaining, 0, duration * 60000),
      endAt: Number(input.timer.endAt) || now
    }
  }
  return {
    ...createInitialState(now, true),
    habits,
    history,
    timer,
    totalXP: safeInt(input.totalXP ?? input.xp),
    theme: input.theme === 'dark' || input.dark === true ? 'dark' : 'light',
    lang: input.lang === 'en' ? 'en' : 'es',
    demo: Boolean(input.demo),
    tutorialSeen: Boolean(input.tutorialSeen),
    activity: (Array.isArray(input.activity) ? input.activity : [])
      .filter(
        (a) =>
          a &&
          validDate(a.date) &&
          typeof a.title === 'string' &&
          ['plant', 'water', 'subtask', 'focus', 'harvest', 'archive'].includes(
            a.type
          )
      )
      .slice(-5000)
      .map((a) => ({
        id: String(a.id || uid()),
        date: a.date,
        at: Number(a.at) || now,
        title: a.title.slice(0, 100),
        habitId: String(a.habitId || ''),
        type: a.type,
        xp: safeInt(a.xp),
        ...(a.type === 'focus' ? { minutes: clamp(a.minutes, 0, 60) } : {})
      })),
    lastReconciled: validDate(input.lastReconciled)
      ? input.lastReconciled
      : dateKey(now)
  }
}
export const reconcile = (state, now = Date.now()) => {
  const today = dateKey(now)
  let next = state
  if (today > state.lastReconciled) {
    const level = getLevel(state.totalXP).level
    next = {
      ...state,
      lastReconciled: today,
      habits: state.habits.map((habit) => {
        let health = habit.health
        let misses = habit.missedDays || 0
        let total = 0
        const from =
          daysBetween(habit.lastEvaluated, today) > 366
            ? shiftDate(today, -366)
            : habit.lastEvaluated
        for (let day = from; day < today; day = shiftDate(day, 1)) {
          if (habit.paused) continue
          const scheduled =
            habit.frequency === 'weekly' && !habit.scheduleDays.length
              ? dateFromKey(day).getDay() === 0 &&
                !(habit.completedDates || []).some(
                  (key) => weekStart(key) === weekStart(day)
                )
              : isScheduled(habit, day)
          if (scheduled) {
            total++
            if (!isWatered(habit, day)) {
              misses++
              if (misses > (level >= 3 ? 2 : 0)) health -= 8
            } else misses = 0
          }
          if (level >= 9) health += 5
        }
        return {
          ...habit,
          health: clamp(health),
          completedToday: isWatered(habit, today),
          streak: misses > 0 ? 0 : habit.streak,
          missedDays: misses,
          boostDate: null,
          totalDays: habit.totalDays + total,
          lastEvaluated: today
        }
      })
    }
  }
  if (next.timer?.status === 'running' && next.timer.endAt <= now)
    next = {
      ...next,
      timer: { ...next.timer, status: 'complete', remaining: 0 }
    }
  return next
}
const addActivity = (state, entry, now) =>
  [
    ...state.activity,
    { id: uid(), date: dateKey(now), at: now, ...entry }
  ].slice(-5000)
export const gardenReducer = (previous, action, now = Date.now()) => {
  const state = reconcile(previous, now)
  const today = dateKey(now)
  const habit = state.habits.find((h) => h.id === action.id)
  const update = (value) => ({
    ...state,
    habits: state.habits.map((h) => (h.id === value.id ? value : h))
  })
  switch (action.type) {
    case 'RECONCILE':
      return state
    case 'PREFERENCES':
      return {
        ...state,
        ...Object.fromEntries(
          Object.entries(action.value).filter(
            ([key, value]) =>
              (key === 'theme' && ['dark', 'light'].includes(value)) ||
              (key === 'lang' && ['es', 'en'].includes(value)) ||
              (key === 'tutorialSeen' && typeof value === 'boolean')
          )
        )
      }
    case 'ADD': {
      if (!action.value.title?.trim() || state.habits.length >= 500)
        return state
      const added = normalizeHabit(
        {
          ...action.value,
          id: uid(),
          health: 20,
          createdAt: now,
          subtasks: (action.value.subtasks || []).slice(0, maxSubtasks(state))
        },
        now
      )
      return {
        ...state,
        habits: [added, ...state.habits],
        activity: addActivity(
          state,
          { type: 'plant', habitId: added.id, title: added.title, xp: 0 },
          now
        )
      }
    }
    case 'EDIT': {
      if (!habit || !action.value.title?.trim()) return state
      return update({
        ...habit,
        ...Object.fromEntries(
          Object.entries(
            normalizeHabit({ ...habit, ...action.value }, now)
          ).filter(([key]) =>
            [
              'title',
              'description',
              'category',
              'frequency',
              'scheduleDays',
              'pomoDuration'
            ].includes(key)
          )
        )
      })
    }
    case 'WATER': {
      if (!habit || !isDue(habit, today)) return state
      let streak = 1
      const dates = habit.completedDates
      const last = dates.at(-1)
      if (habit.frequency === 'weekly' && !habit.scheduleDays.length) {
        if (last && daysBetween(weekStart(last), weekStart(today)) === 7)
          streak = habit.streak + 1
      } else {
        let prior = shiftDate(today, -1)
        for (let i = 0; i < 7 && !isScheduled(habit, prior); i++)
          prior = shiftDate(prior, -1)
        if (last === prior || (!dates.length && habit.streak > 0))
          streak = habit.streak + 1
      }
      const reward = waterReward(state, { ...habit, streak: streak - 1 })
      return {
        ...update({
          ...habit,
          health: clamp(habit.health + reward.growth),
          streak,
          missedDays: 0,
          completedDays: habit.completedDays + 1,
          completedToday: true,
          completedDates: [...dates, today],
          boostDate: habit.boostDate
        }),
        totalXP: state.totalXP + reward.xp,
        activity: addActivity(
          state,
          {
            type: 'water',
            habitId: habit.id,
            title: habit.title,
            xp: reward.xp
          },
          now
        )
      }
    }
    case 'PAUSE':
      return !habit
        ? state
        : {
            ...update({
              ...habit,
              paused: !habit.paused,
              lastEvaluated: today
            }),
            timer: state.timer?.habitId === habit.id ? null : state.timer
          }
    case 'SUB_ADD':
      return !habit ||
        habit.paused ||
        habit.subtasks.length >= maxSubtasks(state) ||
        !action.text?.trim()
        ? state
        : update({
            ...habit,
            subtasks: [
              ...habit.subtasks,
              {
                id: uid(),
                text: action.text.trim().slice(0, 160),
                done: false,
                rewarded: false
              }
            ]
          })
    case 'SUB_TOGGLE': {
      if (!habit || habit.paused) return state
      const sub = habit.subtasks.find((s) => s.id === action.subId)
      if (!sub) return state
      const rewarded = !sub.done && !sub.rewarded
      const xp = rewarded ? Math.round(5 * rewardMultiplier(state)) : 0
      return {
        ...update({
          ...habit,
          health: clamp(
            habit.health +
              (rewarded ? Math.round(5 * rewardMultiplier(state)) : 0)
          ),
          subtasks: habit.subtasks.map((s) =>
            s.id === sub.id
              ? { ...s, done: !s.done, rewarded: s.rewarded || rewarded }
              : s
          )
        }),
        totalXP: state.totalXP + xp,
        activity: rewarded
          ? addActivity(
              state,
              { type: 'subtask', habitId: habit.id, title: habit.title, xp },
              now
            )
          : state.activity
      }
    }
    case 'SUB_REMOVE':
      return !habit
        ? state
        : update({
            ...habit,
            subtasks: habit.subtasks.filter((s) => s.id !== action.subId)
          })
    case 'HARVEST':
    case 'ARCHIVE': {
      if (
        !habit ||
        (action.type === 'HARVEST' && (habit.paused || habit.health < 100))
      )
        return state
      const harvested = action.type === 'HARVEST'
      const xp = harvested
        ? Math.round(
            (80 + (getLevel(state.totalXP).level >= 6 ? 20 : 0)) *
              rewardMultiplier(state)
          )
        : 0
      return {
        ...state,
        habits: state.habits.filter((h) => h.id !== habit.id),
        history: [
          {
            ...habit,
            id: uid(),
            habitId: habit.id,
            finalStatus: harvested ? 'harvested' : 'abandoned',
            archivedAt: now,
            xp
          },
          ...state.history
        ],
        totalXP: state.totalXP + xp,
        timer: state.timer?.habitId === habit.id ? null : state.timer,
        activity: addActivity(
          state,
          {
            type: harvested ? 'harvest' : 'archive',
            habitId: habit.id,
            title: habit.title,
            xp
          },
          now
        )
      }
    }
    case 'TIMER_START': {
      if (
        !habit ||
        habit.paused ||
        (state.timer && state.timer.status !== 'idle')
      )
        return state
      const duration = POMO_OPTS.some((o) => o.min === action.duration)
        ? action.duration
        : habit.pomoDuration
      return {
        ...state,
        timer: {
          id: uid(),
          habitId: habit.id,
          duration,
          status: 'running',
          remaining: duration * 60000,
          endAt: now + duration * 60000
        }
      }
    }
    case 'TIMER_PAUSE':
      return state.timer?.status === 'running'
        ? {
            ...state,
            timer: {
              ...state.timer,
              status: 'paused',
              remaining: Math.max(0, state.timer.endAt - now)
            }
          }
        : state
    case 'TIMER_RESUME':
      return state.timer?.status === 'paused'
        ? {
            ...state,
            timer: {
              ...state.timer,
              status: 'running',
              endAt: now + state.timer.remaining
            }
          }
        : state
    case 'TIMER_RESET':
      return { ...state, timer: null }
    case 'TIMER_CLAIM': {
      if (state.timer?.status !== 'complete') return state
      const target = state.habits.find((h) => h.id === state.timer.habitId)
      if (!target || target.paused) return { ...state, timer: null }
      const duration = state.timer.duration
      const bonus = POMO_OPTS.find(
        (o) =>
          o.min ===
          (duration === 5 && getLevel(state.totalXP).level >= 5 ? 15 : duration)
      ).bonus
      const xp = Math.round(
        Math.round(15 + (bonus / 50) * 30) * rewardMultiplier(state)
      )
      return {
        ...update({
          ...target,
          health: clamp(
            target.health + Math.round(bonus * rewardMultiplier(state))
          ),
          boostDate: today
        }),
        timer: null,
        totalXP: state.totalXP + xp,
        activity: addActivity(
          state,
          {
            type: 'focus',
            habitId: target.id,
            title: target.title,
            minutes: duration,
            xp
          },
          now
        )
      }
    }
    case 'IMPORT':
      return reconcile(normalizeState(action.value, now), now)
    case 'START_EMPTY':
      return {
        ...createInitialState(now, true),
        theme: state.theme,
        lang: state.lang,
        tutorialSeen: true
      }
    default:
      return state
  }
}
export const filterHabits = (
  habits,
  { search = '', category = 'all', status = 'all', sort = 'recent' },
  today
) => {
  const normalizeText = (text) =>
    text
      .toLocaleLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
  const needle = normalizeText(search.trim())
  return habits
    .filter(
      (h) =>
        (!needle ||
          normalizeText(h.title + ' ' + h.description).includes(needle)) &&
        (category === 'all' || h.category === category) &&
        (status === 'all' ||
          (status === 'pending' && isDue(h, today)) ||
          (status === 'done' && isWatered(h, today)) ||
          (status === 'paused' && h.paused) ||
          (status === 'ready' && !h.paused && h.health >= 100))
    )
    .sort((a, b) =>
      sort === 'name'
        ? a.title.localeCompare(b.title)
        : sort === 'health'
          ? a.health - b.health
          : b.createdAt - a.createdAt
    )
}
