import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SnackbarItem from './SnackbarItem.vue'
import type { Snackbar } from '@/store/snackbar'

const make = (overrides: Partial<Snackbar> = {}): Snackbar => ({
  id: 1,
  content: 'Saved',
  type: 'success',
  operationType: '',
  buttonUrl: '',
  buttonLabel: 'View',
  timeout: 1000,
  variant: 'solid',
  ...overrides,
})

const mountItem = (item: Snackbar, preview = false) =>
  mount(SnackbarItem, {
    props: { item, preview },
    global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } },
  })

describe('SnackbarItem', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('renders the message as text, never as HTML', () => {
    const wrapper = mountItem(make({ content: '<img src=x onerror="alert(1)">' }))
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.text()).toContain('<img src=x onerror="alert(1)">')
  })

  it('dismisses itself after the timeout', () => {
    const wrapper = mountItem(make())
    vi.advanceTimersByTime(999)
    expect(wrapper.emitted('dismiss')).toBeUndefined()
    vi.advanceTimersByTime(1)
    expect(wrapper.emitted('dismiss')).toHaveLength(1)
  })

  it('pauses the countdown while hovered', async () => {
    const wrapper = mountItem(make())
    vi.advanceTimersByTime(600)
    await wrapper.trigger('mouseenter')
    vi.advanceTimersByTime(5000)
    expect(wrapper.emitted('dismiss')).toBeUndefined()

    await wrapper.trigger('mouseleave')
    vi.advanceTimersByTime(399)
    expect(wrapper.emitted('dismiss')).toBeUndefined()
    vi.advanceTimersByTime(1)
    expect(wrapper.emitted('dismiss')).toHaveLength(1)
  })

  it('stays open when the timeout is 0', () => {
    const wrapper = mountItem(make({ timeout: 0 }))
    vi.advanceTimersByTime(60_000)
    expect(wrapper.emitted('dismiss')).toBeUndefined()
    expect(wrapper.find('.snackbar__progress').exists()).toBe(false)
  })

  it('closes from the close button', async () => {
    const wrapper = mountItem(make())
    await wrapper.find('.snackbar__close').trigger('click')
    expect(wrapper.emitted('dismiss')).toHaveLength(1)
  })

  it('runs the action callback and closes', async () => {
    const onAction = vi.fn()
    const wrapper = mountItem(make({ onAction, buttonLabel: 'Undo' }))
    const action = wrapper.find('button.snackbar__action')

    expect(action.text()).toBe('Undo')
    await action.trigger('click')
    expect(onAction).toHaveBeenCalledOnce()
    expect(wrapper.emitted('dismiss')).toHaveLength(1)
  })

  it('announces errors and warnings as alerts', () => {
    expect(mountItem(make({ type: 'error' })).attributes('role')).toBe('alert')
    expect(mountItem(make({ type: 'info' })).attributes('role')).toBe('status')
  })

  it('shows a title only when there is an operation type', () => {
    expect(mountItem(make()).find('.snackbar__title').exists()).toBe(false)
    expect(mountItem(make({ operationType: 'save' })).find('.snackbar__title').text()).toBe('Success')
  })

  it('in preview mode has no close button and never dismisses', () => {
    const wrapper = mountItem(make(), true)
    vi.advanceTimersByTime(5000)
    expect(wrapper.find('.snackbar__close').exists()).toBe(false)
    expect(wrapper.emitted('dismiss')).toBeUndefined()
  })
})
