import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  createInitialState,
  gardenReducer,
  normalizeState,
  normalizeHabit,
  reconcile,
  dateKey,
  shiftDate,
  weekStart,
  isDue,
  isWatered,
  getLevel,
  filterHabits,
  STORAGE_KEY
} from '../src/lib/garden.js'
import { createGardenStore } from '../src/lib/store.js'

const at = (key, hour = 12) =>
  new Date(key + 'T' + String(hour).padStart(2, '0') + ':00:00').getTime()
const NOW = at('2026-11-13')
const reduce = (state, action, time = NOW) => gardenReducer(state, action, time)
const fixture = (value = {}, now = NOW) =>
  reduce(
    createInitialState(now, true),
    {
      type: 'ADD',
      value: {
        title: 'Leer con intención',
        category: 'learning',
        frequency: 'daily',
        ...value
      }
    },
    now
  )
const habitOf = (state) => state.habits[0]
const memory = () => {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  }
}

test('las fechas siguen el calendario local, los días de descanso y las semanas de lunes a domingo', () => {
  assert.equal(dateKey(new Date(2026, 10, 13, 23, 59)), '2026-11-13')
  assert.equal(shiftDate('2024-02-28', 1), '2024-02-29')
  assert.equal(shiftDate('2026-12-31', 1), '2027-01-01')
  assert.equal(weekStart('2026-11-15'), '2026-11-09')
})

test('el riego y su XP se reciben una sola vez en el día programado', () => {
  let state = fixture()
  const id = habitOf(state).id
  state = reduce(state, { type: 'WATER', id })
  assert.equal(habitOf(state).health, 32)
  assert.equal(state.totalXP, 10)
  assert.equal(habitOf(state).streak, 1)
  assert.equal(isWatered(habitOf(state), '2026-11-13'), true)
  const same = reduce(state, { type: 'WATER', id })
  assert.equal(same, state)
  const tomorrow = reconcile(state, at('2026-11-14'))
  assert.equal(habitOf(tomorrow).completedToday, false)
  assert.equal(isDue(habitOf(tomorrow), '2026-11-14'), true)
})

test('los fines de semana no rompen una racha de lunes a viernes', () => {
  let state = fixture({ frequency: 'weekdays' })
  const id = habitOf(state).id
  state = reduce(state, { type: 'WATER', id })
  state = reconcile(state, at('2026-11-16'))
  assert.equal(habitOf(state).health, 32)
  assert.equal(habitOf(state).streak, 1)
  state = reduce(state, { type: 'WATER', id }, at('2026-11-16'))
  assert.equal(habitOf(state).streak, 2)
})

test('la frecuencia semanal requiere un único riego y no castiga antes de terminar la semana', () => {
  let state = fixture({ frequency: 'weekly' }, at('2026-11-09'))
  const id = habitOf(state).id
  state = reconcile(state, at('2026-11-15'))
  assert.equal(habitOf(state).health, 20)
  state = reduce(state, { type: 'WATER', id }, at('2026-11-15'))
  state = reconcile(state, at('2026-11-16'))
  assert.equal(habitOf(state).health, 32)
  assert.equal(isDue(habitOf(state), '2026-11-16'), true)
  state = reduce(state, { type: 'WATER', id }, at('2026-11-16'))
  assert.equal(habitOf(state).streak, 2)
  assert.equal(isDue(habitOf(state), '2026-11-17'), false)
  const missed = reconcile(
    fixture({ frequency: 'weekly' }, at('2026-11-09')),
    at('2026-11-16')
  )
  assert.equal(habitOf(missed).health, 12)
})

test('los días explícitos prevalecen sobre la frecuencia y un descanso no otorga recompensas', () => {
  let state = fixture({ scheduleDays: [0, 2] })
  const id = habitOf(state).id
  assert.equal(isDue(habitOf(state), '2026-11-13'), false)
  assert.equal(reduce(state, { type: 'WATER', id }), state)
  state = reconcile(state, at('2026-11-16'))
  assert.equal(habitOf(state).health, 20)
  assert.equal(isDue(habitOf(state), '2026-11-16'), true)
})

test('la salud se evalúa una sola vez por día y la gracia del nivel 3 persiste entre visitas', () => {
  let state = fixture()
  state = {
    ...state,
    totalXP: 350,
    habits: [{ ...habitOf(state), health: 60 }]
  }
  state = reconcile(state, at('2026-11-14'))
  assert.equal(habitOf(state).health, 60)
  assert.equal(habitOf(state).missedDays, 1)
  state = reconcile(state, at('2026-11-15'))
  assert.equal(habitOf(state).health, 60)
  state = reconcile(state, at('2026-11-16'))
  assert.equal(habitOf(state).health, 52)
  assert.equal(habitOf(state).missedDays, 3)
  assert.equal(reconcile(state, at('2026-11-16')), state)
})

test('el semillero conserva salud y bloquea el riego y el temporizador', () => {
  let state = fixture()
  const id = habitOf(state).id
  state = reduce(state, { type: 'PAUSE', id })
  const paused = reconcile(state, at('2027-02-15'))
  assert.equal(habitOf(paused).health, 20)
  assert.equal(reduce(paused, { type: 'WATER', id }, at('2027-02-15')), paused)
  assert.equal(
    reduce(paused, { type: 'TIMER_START', id, duration: 5 }, at('2027-02-15'))
      .timer,
    null
  )
})

test('marcar y desmarcar la misma subtarea no duplica el crecimiento ni el XP', () => {
  let state = fixture()
  const id = habitOf(state).id
  state = reduce(state, { type: 'SUB_ADD', id, text: 'Un capítulo' })
  const subId = habitOf(state).subtasks[0].id
  state = reduce(state, { type: 'SUB_TOGGLE', id, subId })
  assert.equal(state.totalXP, 5)
  assert.equal(habitOf(state).health, 25)
  state = reduce(state, { type: 'SUB_TOGGLE', id, subId })
  state = reduce(state, { type: 'SUB_TOGGLE', id, subId })
  assert.equal(state.totalXP, 5)
  assert.equal(habitOf(state).health, 25)
})

test('el límite de subtareas respeta los niveles sin descartar datos importados', () => {
  let state = fixture()
  const id = habitOf(state).id
  for (let n = 0; n < 6; n++)
    state = reduce(state, { type: 'SUB_ADD', id, text: 'Paso ' + n })
  assert.equal(habitOf(state).subtasks.length, 4)
  state = { ...state, totalXP: 150 }
  state = reduce(state, { type: 'SUB_ADD', id, text: 'Quinto paso' })
  assert.equal(habitOf(state).subtasks.length, 5)
})

test('los hitos de racha otorgan un bonus al llegar a cinco días, no todos los días posteriores', () => {
  let state = fixture()
  const id = habitOf(state).id
  state = {
    ...state,
    habits: [{ ...habitOf(state), streak: 4, completedDates: ['2026-11-12'] }]
  }
  state = reduce(state, { type: 'WATER', id })
  assert.equal(habitOf(state).streak, 5)
  assert.equal(state.totalXP, 30)
  state = reduce(state, { type: 'WATER', id }, at('2026-11-14'))
  assert.equal(habitOf(state).streak, 6)
  assert.equal(state.totalXP, 40)
})

test('Pomodoro: pausa, reanuda, conserva el plazo y concede la recompensa una sola vez', () => {
  let state = fixture()
  const id = habitOf(state).id
  state = reduce(state, { type: 'TIMER_START', id, duration: 5 })
  state = reduce(state, { type: 'TIMER_PAUSE' }, NOW + 60000)
  assert.equal(state.timer.remaining, 240000)
  state = reduce(state, { type: 'TIMER_RESUME' }, NOW + 600000)
  assert.equal(state.timer.endAt, NOW + 840000)
  const premature = reduce(state, { type: 'TIMER_CLAIM' }, NOW + 700000)
  assert.equal(premature.totalXP, 0)
  state = reduce(state, { type: 'RECONCILE' }, NOW + 840001)
  assert.equal(state.timer.status, 'complete')
  state = reduce(state, { type: 'TIMER_CLAIM' }, NOW + 840001)
  assert.equal(state.timer, null)
  assert.equal(state.totalXP, 19)
  assert.equal(habitOf(state).health, 26)
  assert.equal(state.activity.filter((a) => a.type === 'focus').length, 1)
  assert.equal(reduce(state, { type: 'TIMER_CLAIM' }, NOW + 840001), state)
  state = reduce(state, { type: 'WATER', id }, NOW + 840001)
  assert.equal(habitOf(state).health, 50)
  assert.equal(state.totalXP, 29)
})

test('un temporizador activo nunca se reemplaza por otra sesión y se cancela al pausar su hábito', () => {
  let state = fixture()
  const id = habitOf(state).id
  state = reduce(state, { type: 'TIMER_START', id, duration: 5 })
  const first = state.timer.id
  state = reduce(state, { type: 'TIMER_START', id, duration: 60 })
  assert.equal(state.timer.id, first)
  state = reduce(state, { type: 'PAUSE', id })
  assert.equal(state.timer, null)
})

test('cosechar exige 100% y archiva exactamente una vez con la recompensa correspondiente', () => {
  let state = fixture()
  const id = habitOf(state).id
  assert.equal(reduce(state, { type: 'HARVEST', id }), state)
  state = { ...state, habits: [{ ...habitOf(state), health: 100 }] }
  state = reduce(state, { type: 'HARVEST', id })
  assert.equal(state.habits.length, 0)
  assert.equal(state.history.length, 1)
  assert.equal(state.history[0].finalStatus, 'harvested')
  assert.equal(state.totalXP, 80)
  assert.equal(reduce(state, { type: 'HARVEST', id }), state)
})

test('el archivo conserva la historia, no añade XP y respeta los límites de nivel', () => {
  const before = fixture()
  const state = reduce(before, { type: 'ARCHIVE', id: habitOf(before).id })
  assert.equal(state.history[0].finalStatus, 'abandoned')
  assert.equal(state.totalXP, 0)
  assert.equal(getLevel(149).level, 1)
  assert.equal(getLevel(150).level, 2)
  assert.equal(getLevel(9500).level, 10)
  assert.equal(getLevel(9500).pct, 100)
})

test('el jardín, las preferencias y un temporizador se recuperan al recargar el almacenamiento', () => {
  const storage = memory()
  let now = NOW
  const store = createGardenStore(storage, () => now)
  store.dispatch({ type: 'START_EMPTY' })
  store.dispatch({
    type: 'ADD',
    value: { title: 'Meditación', category: 'mindfulness' }
  })
  const id = habitOf(store.getSnapshot()).id
  store.dispatch({ type: 'WATER', id })
  store.dispatch({ type: 'PREFERENCES', value: { theme: 'dark', lang: 'en' } })
  store.dispatch({ type: 'TIMER_START', id, duration: 5 })
  now += 301000
  const restored = createGardenStore(storage, () => now)
  assert.equal(habitOf(restored.getSnapshot()).title, 'Meditación')
  assert.equal(restored.getSnapshot().theme, 'dark')
  assert.equal(restored.getSnapshot().lang, 'en')
  assert.equal(restored.getSnapshot().totalXP, 10)
  assert.equal(restored.getSnapshot().timer.status, 'complete')
})

test('los respaldos se validan y un archivo roto no reemplaza silenciosamente el jardín', () => {
  const state = fixture()
  const restored = normalizeState(JSON.parse(JSON.stringify(state)), NOW)
  assert.equal(habitOf(restored).title, habitOf(state).title)
  assert.throws(() => normalizeState({ habits: 'bad', history: [] }, NOW))
  assert.throws(() => normalizeState({ ...state, version: 99 }, NOW))
  assert.throws(() =>
    normalizeState({ ...state, habits: [habitOf(state), habitOf(state)] }, NOW)
  )
  assert.throws(() =>
    normalizeState(
      { ...state, history: [{ title: 'x', finalStatus: 'bad' }] },
      NOW
    )
  )
  const storage = memory()
  storage.setItem(STORAGE_KEY, '{bad-json')
  const broken = createGardenStore(storage, () => NOW)
  assert.equal(broken.getSnapshot().storageError, 'read')
  assert.equal(storage.getItem(STORAGE_KEY), '{bad-json')
})

test('cuando falla el almacenamiento el usuario conserva el estado en memoria y recibe un indicador de error', () => {
  const store = createGardenStore(
    {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota')
      }
    },
    () => NOW
  )
  store.dispatch({ type: 'ADD', value: { title: 'Caminar' } })
  assert.equal(store.getSnapshot().habits[0].title, 'Caminar')
  assert.equal(store.getSnapshot().storageError, 'write')
  assert.match(store.export(), /Caminar/)
})

test('la búsqueda ignora mayúsculas, espacios y acentos y combina categoría y estado', () => {
  const state = fixture({
    title: 'Meditación tranquila',
    category: 'mindfulness'
  })
  const h = habitOf(state)
  assert.equal(
    filterHabits(
      state.habits,
      { search: ' MEDITACION ', category: 'mindfulness', status: 'pending' },
      '2026-11-13'
    ).length,
    1
  )
  assert.equal(
    filterHabits(state.habits, { category: 'learning' }, '2026-11-13').length,
    0
  )
  assert.equal(
    filterHabits([{ ...h, paused: true }], { status: 'paused' }, '2026-11-13')
      .length,
    1
  )
  assert.equal(normalizeHabit({ title: 'x', health: 999 }).health, 100)
})

test('empezar vacío respeta el idioma y el tema, y vacía progreso e historial', () => {
  const before = { ...fixture(), theme: 'dark', lang: 'en', totalXP: 350 }
  const state = reduce(before, { type: 'START_EMPTY' })
  assert.equal(state.habits.length, 0)
  assert.equal(state.history.length, 0)
  assert.equal(state.totalXP, 0)
  assert.equal(state.theme, 'dark')
  assert.equal(state.lang, 'en')
  assert.equal(state.demo, false)
})
