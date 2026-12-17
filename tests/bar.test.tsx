import { expect, mock, test } from 'claude-code/testing'

const BAR = {
  plugin: 'prompt-bar',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

type Options = { draft?: string; isAnswered?: boolean; isEmpty?: boolean; typedMeanwhile?: string }

function world(on: any, o: Options = {}) {
  const seen = { calls: 0, filled: [] as string[], copied: [] as string[], box: o.draft ?? 'fix the bug' }
  mock.clock(on, { now: 1_000_000 })
  on('session.usage', () => ({
    value: o.isEmpty
      ? { startedAt: 0, context: { window: 200000 }, rateLimits: [] }
      : {
          startedAt: 0,
          context: { window: 200000, percent: 9 },
          rateLimits: [
            { kind: 'five_hour', percentUsed: 5 },
            { kind: 'seven_day', percentUsed: 42 },
          ],
          promptCache: { isWarm: true, expiresAt: 1_000_000 + 53 * 60_000, ttl: '1h' },
        },
  }))
  on('session.model', () => ({ value: 'some-model' }))
  on('model.complete', () => {
    seen.calls += 1
    if (o.typedMeanwhile) seen.box = o.typedMeanwhile
    const usage = { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }
    return {
      value:
        o.isAnswered === false
          ? { isAnswered: false, reason: 'api-error', usage }
          : { isAnswered: true, text: 'STRONGER', usage },
    }
  })
  on('prompt.read', () => ({ value: { text: seen.box, cursor: 0 } }))
  on('prompt.fill', (_: unknown, e: { text: string }) => {
    seen.filled.push(e.text)
    return { isFilled: true, text: e.text, cursor: e.text.length }
  })
  on('ui.copy', (_: unknown, e: { text: string }) => {
    seen.copied.push(e.text)
    return { value: { isCopied: true } }
  })
  on('ui.toast', () => ({ value: undefined }))
  return seen
}

for (const surface of ['terminal', 'desktop'] as const) {
  test(`${surface}: shows the figures with no model call, one per press`, async ($, on) => {
    const seen = world(on)
    const ui = await $.ui.mount({ ...BAR, surface })
    for (const text of [/9%/, /5%/, /42%/, /warm 53m/]) {
      expect(await ui.find({ type: 'Text', text })).toBeDefined()
    }
    expect(seen.calls).toBe(0)
    await ui.press({ key: 'master' })
    expect(seen.calls).toBe(1)
    expect(seen.filled).toEqual(['STRONGER'])
    await ui.unmount()
  })
}

test('no readings yet: dashes and cold, not zeros', async ($, on) => {
  world(on, { isEmpty: true })
  const ui = await $.ui.mount({ ...BAR, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /cold/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /–/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /0%/ })).toBeUndefined()
  await ui.unmount()
})

for (const [name, options, calls, copied] of [
  ['empty draft', { draft: '  ' }, 0, 0],
  ['failed call', { isAnswered: false }, 1, 0],
  ['typed meanwhile', { typedMeanwhile: 'new words' }, 1, 1],
] as const) {
  test(`${name}: the draft is left alone`, async ($, on) => {
    const seen = world(on, options)
    const ui = await $.ui.mount({ ...BAR, surface: 'desktop' })
    await ui.press({ key: 'master' })
    expect(seen.calls).toBe(calls)
    expect(seen.filled).toEqual([])
    expect(seen.copied.length).toBe(copied)
    await ui.unmount()
  })
}
