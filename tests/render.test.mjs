import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServer } from 'vite'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createInitialState } from '../src/lib/garden.js'
import { TR } from '../src/data/original.js'

test('todas las pantallas y los formularios se renderizan y la autoría aparece en el pie', async () => {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
    logLevel: 'error'
  })
  try {
    const { GardenContext } = await server.ssrLoadModule('/src/lib/context.js')
    const views = await server.ssrLoadModule('/src/components/Views.jsx')
    const state = createInitialState()
    const context = {
      state,
      t: (es) => es,
      L: TR.es,
      dispatch() {},
      navigate() {},
      openAdd() {},
      openHabit() {},
      editHabit() {},
      confirmArchive() {},
      confirmImport() {},
      confirmReset() {},
      exportBackup() {},
      openHelp() {}
    }
    const render = (Component, props = {}) =>
      renderToStaticMarkup(
        React.createElement(
          GardenContext.Provider,
          { value: context },
          React.createElement(Component, props)
        )
      )
    for (const name of [
      'Overview',
      'HabitsView',
      'FocusView',
      'GreenhouseView',
      'AnalyticsView'
    ]) {
      const html = render(views[name])
      assert.ok(html.length > 500, name)
      assert.doesNotMatch(html, /NaN|undefined%/)
    }
    for (const path of ['HabitForm', 'HabitDetail', 'Settings', 'Help']) {
      const { default: Component } = await server.ssrLoadModule(
        '/src/components/' + path + '.jsx'
      )
      assert.ok(
        render(Component, { habit: state.habits[0], onClose() {} }).length >
          500,
        path
      )
    }
    const { default: App } = await server.ssrLoadModule('/src/App.jsx')
    const html = renderToStaticMarkup(React.createElement(App))
    assert.match(html, /Hecho por/)
    assert.match(html, /Josmer Bertel Calle/)
    assert.match(html, /https:\/\/github.com\/JOSY12/)
    assert.match(html, /Navegación móvil/)
    assert.doesNotMatch(html, /LuZap|⚡/)
  } finally {
    await server.close()
  }
})
