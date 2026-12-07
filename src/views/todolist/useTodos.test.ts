import { describe, it, expect, beforeEach } from 'vitest'
import { nextTick } from 'vue'
import useTodos, { STORAGE_KEY } from './useTodos'

describe('useTodos', () => {
  beforeEach(() => localStorage.clear())

  it('ignores blank text and trims the rest', () => {
    const { todos, add } = useTodos()
    expect(add('   ')).toBeNull()
    add('  Buy milk  ')
    expect(todos.value.map(t => t.text)).toEqual(['Buy milk'])
  })

  it('gives duplicates their own ids', () => {
    const { todos, add } = useTodos()
    add('Same')
    add('Same')
    expect(new Set(todos.value.map(t => t.id)).size).toBe(2)
  })

  it('toggles and counts', () => {
    const { add, toggle, doneCount, activeCount } = useTodos()
    const a = add('a')!
    add('b')
    toggle(a.id)
    expect(doneCount.value).toBe(1)
    expect(activeCount.value).toBe(1)
  })

  it('filters', () => {
    const { add, toggle, filter, visible } = useTodos()
    toggle(add('a')!.id)
    add('b')

    filter.value = 'active'
    expect(visible.value.map(t => t.text)).toEqual(['b'])
    filter.value = 'done'
    expect(visible.value.map(t => t.text)).toEqual(['a'])
  })

  it('undoes a delete back into the same place', () => {
    const { todos, add, remove } = useTodos()
    add('a')
    const b = add('b')!
    add('c')

    const undo = remove(b.id)
    expect(todos.value.map(t => t.text)).toEqual(['a', 'c'])
    undo()
    undo() // a second call must not duplicate it
    expect(todos.value.map(t => t.text)).toEqual(['a', 'b', 'c'])
  })

  it('undoes clearing finished tasks without losing new ones', () => {
    const { todos, add, toggle, clearDone } = useTodos()
    toggle(add('a')!.id)
    add('b')
    toggle(add('c')!.id)

    const undo = clearDone()
    expect(todos.value.map(t => t.text)).toEqual(['b'])
    add('d')
    undo()
    expect(todos.value.map(t => t.text)).toEqual(['a', 'b', 'c', 'd'])
  })

  it('persists to and restores from localStorage', async () => {
    const first = useTodos()
    first.add('Keep me')
    await nextTick()

    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toHaveLength(1)
    expect(useTodos().todos.value.map(t => t.text)).toEqual(['Keep me'])
  })

  it('survives corrupt storage', () => {
    localStorage.setItem(STORAGE_KEY, '{not json')
    expect(useTodos().todos.value).toEqual([])

    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 1 }, { id: 'x', text: 'ok', done: false }]))
    expect(useTodos().todos.value.map(t => t.text)).toEqual(['ok'])
  })
})
