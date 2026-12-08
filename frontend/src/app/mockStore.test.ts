import { beforeEach, describe, expect, it } from 'vitest'
import { createLocalReport, localMatches, localReportsForOwner } from './mockStore'

describe('local report matching', () => {
  beforeEach(() => localStorage.clear())

  it('matches separate owners’ reports with the same category, details, and campus zone', () => {
    const found = createLocalReport({
      kind: 'found',
      description: 'Navy backpack with a yellow keyring and zip pockets',
      category: 'Bags',
      zone: 'Library',
      when: 'Today, morning',
      ownerEmail: 'finder@campus.edu',
    })
    const lost = createLocalReport({
      kind: 'lost',
      description: 'Navy backpack with a yellow keyring and zip pockets',
      category: 'Bags',
      zone: 'Library',
      when: 'Today, morning',
      ownerEmail: 'owner@campus.edu',
    })

    expect(localMatches(lost.id)).toEqual([{ report: found, score: 100 }])
    expect(localReportsForOwner('finder@campus.edu')).toEqual([found])
    expect(localReportsForOwner('owner@campus.edu')).toEqual([lost])
  })

  it('does not match items from different categories', () => {
    const found = createLocalReport({
      kind: 'found',
      description: 'Silver wallet with cards',
      category: 'Wallets & cards',
      zone: 'Library',
      when: 'Today, morning',
      ownerEmail: 'finder@campus.edu',
    })
    const lost = createLocalReport({
      kind: 'lost',
      description: 'Navy backpack with a yellow keyring',
      category: 'Bags',
      zone: 'Library',
      when: 'Today, morning',
      ownerEmail: 'owner@campus.edu',
    })

    expect(localMatches(lost.id)).toEqual([])
    expect(localMatches(found.id)).toEqual([])
  })
})
