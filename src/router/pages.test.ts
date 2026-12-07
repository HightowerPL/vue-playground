import { describe, it, expect } from 'vitest'
import { router } from './index'
import { PAGES, PAGE_GROUPS } from './pages'

describe('PAGES', () => {
  it.each(PAGES.map(page => [page.path]))('%s has a route', (path) => {
    expect(router.resolve(path).matched.length).toBeGreaterThan(0)
  })

  it('has no duplicate paths', () => {
    const paths = PAGES.map(page => page.path)
    expect(new Set(paths).size).toBe(paths.length)
  })

  it('describes every page', () => {
    for (const page of PAGES) {
      expect(page.name, page.path).not.toBe('')
      expect(page.icon, page.path).not.toBe('')
      expect(page.description, page.path).not.toBe('')
    }
  })

  it('puts every page in the sidebar', () => {
    const grouped = PAGE_GROUPS.flatMap(group => group.pages)
    expect(grouped).toEqual(expect.arrayContaining(PAGES))
  })
})
