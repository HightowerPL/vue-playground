import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useSnackbar, MAX_SNACKBARS, DEFAULT_TIMEOUT } from './snackbar'

describe('useSnackbar', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts empty in the top right corner', () => {
    const store = useSnackbar()
    expect(store.items).toEqual([])
    expect(store.isOpen).toBe(false)
    expect(store.position).toBe('top-right')
  })

  it('stacks bars instead of replacing them', () => {
    const store = useSnackbar()
    store.show({ content: 'one', type: 'success' })
    store.show({ content: 'two', type: 'error' })

    expect(store.items.map(i => i.content)).toEqual(['one', 'two'])
    expect(store.getType).toBe('error')
    expect(store.getContent).toBe('two')
  })

  it('fills in defaults', () => {
    const store = useSnackbar()
    store.show({ content: 'hi', type: 'whatever' })
    const [item] = store.items

    expect(item.type).toBe('info')
    expect(item.timeout).toBe(DEFAULT_TIMEOUT)
    expect(item.variant).toBe('solid')
    expect(item.operationType).toBe('')
  })

  it('joins object content into one line', () => {
    const store = useSnackbar()
    store.show({ content: { a: 'Name is required.', b: 'Email is invalid.' }, type: 'error' })
    expect(store.getContent).toBe('Name is required. Email is invalid.')
  })

  it('derives the action label from the operation type', () => {
    const store = useSnackbar()
    store.show({ content: 'x', type: 'success', operationType: 'order', buttonUrl: '/orders' })
    expect(store.latest?.buttonLabel).toBe('View order')
  })

  it("labels a callback action 'Undo' by default", () => {
    const store = useSnackbar()
    store.show({ content: 'x', type: 'info', onAction: () => {} })
    expect(store.latest?.buttonLabel).toBe('Undo')
  })

  it(`keeps at most ${MAX_SNACKBARS}, dropping the oldest`, () => {
    const store = useSnackbar()
    for (let i = 1; i <= MAX_SNACKBARS + 2; i++) store.show({ content: `#${i}`, type: 'info' })

    expect(store.items).toHaveLength(MAX_SNACKBARS)
    expect(store.items[0].content).toBe('#3')
  })

  it('hides one bar by id, or all without one', () => {
    const store = useSnackbar()
    const first = store.show({ content: 'a', type: 'info' })
    store.show({ content: 'b', type: 'info' })

    store.hide(first)
    expect(store.items.map(i => i.content)).toEqual(['b'])

    store.hide()
    expect(store.isOpen).toBe(false)
  })

  it('changes position', () => {
    const store = useSnackbar()
    store.setPosition('bottom-right')
    expect(store.position).toBe('bottom-right')
  })
})
