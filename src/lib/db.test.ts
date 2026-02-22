import 'fake-indexeddb/auto'
import { describe, it, expect, beforeEach } from 'vitest'
import {
  getAllInterviews,
  getInterview,
  saveInterview,
  deleteInterview,
  importInterviews,
  exportInterviews,
} from './db'
import type { Interview } from './types'

function makeInterview(overrides: Partial<Interview> = {}): Interview {
  return {
    id: crypto.randomUUID(),
    name: 'Test Person',
    country: 'Japan',
    photo: null,
    answers: Array(10).fill('answer'),
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}

// fake-indexeddb shares state across tests in the same module,
// so we clear the DB between tests by deleting all records
beforeEach(async () => {
  const all = await getAllInterviews()
  for (const iv of all) {
    await deleteInterview(iv.id)
  }
})

describe('db', () => {
  it('starts empty', async () => {
    const all = await getAllInterviews()
    expect(all).toEqual([])
  })

  it('saves and retrieves an interview', async () => {
    const iv = makeInterview({ name: 'Alice' })
    await saveInterview(iv)

    const retrieved = await getInterview(iv.id)
    expect(retrieved).toEqual(iv)

    const all = await getAllInterviews()
    expect(all).toHaveLength(1)
  })

  it('updates an existing interview via save', async () => {
    const iv = makeInterview({ name: 'Bob' })
    await saveInterview(iv)

    const updated = { ...iv, name: 'Robert' }
    await saveInterview(updated)

    const retrieved = await getInterview(iv.id)
    expect(retrieved?.name).toBe('Robert')

    const all = await getAllInterviews()
    expect(all).toHaveLength(1)
  })

  it('deletes an interview', async () => {
    const iv = makeInterview()
    await saveInterview(iv)
    await deleteInterview(iv.id)

    const retrieved = await getInterview(iv.id)
    expect(retrieved).toBeUndefined()

    const all = await getAllInterviews()
    expect(all).toHaveLength(0)
  })

  it('deleting a nonexistent id does not throw', async () => {
    await expect(deleteInterview('nonexistent')).resolves.toBeUndefined()
  })

  it('exports all interviews', async () => {
    const iv1 = makeInterview({ name: 'One' })
    const iv2 = makeInterview({ name: 'Two' })
    await saveInterview(iv1)
    await saveInterview(iv2)

    const exported = await exportInterviews()
    expect(exported).toHaveLength(2)
    expect(exported.map(e => e.name).sort()).toEqual(['One', 'Two'])
  })

  it('imports interviews and skips duplicates', async () => {
    const existing = makeInterview({ name: 'Existing' })
    await saveInterview(existing)

    const newOne = makeInterview({ name: 'New' })
    const count = await importInterviews([existing, newOne])

    expect(count).toBe(1) // only newOne imported
    const all = await getAllInterviews()
    expect(all).toHaveLength(2)
  })

  it('imports into an empty database', async () => {
    const interviews = [
      makeInterview({ name: 'A' }),
      makeInterview({ name: 'B' }),
      makeInterview({ name: 'C' }),
    ]
    const count = await importInterviews(interviews)

    expect(count).toBe(3)
    const all = await getAllInterviews()
    expect(all).toHaveLength(3)
  })
})
