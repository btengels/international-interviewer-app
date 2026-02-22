import { openDB, type DBSchema } from 'idb'
import type { Interview } from './types'

interface InterviewDB extends DBSchema {
  interviews: {
    key: string
    value: Interview
    indexes: { 'by-date': string }
  }
}

const DB_NAME = 'world-interview-explorer'
const DB_VERSION = 1

function getDB() {
  return openDB<InterviewDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const store = db.createObjectStore('interviews', { keyPath: 'id' })
      store.createIndex('by-date', 'createdAt')
    },
  })
}

export async function getAllInterviews(): Promise<Interview[]> {
  const db = await getDB()
  return db.getAll('interviews')
}

export async function getInterview(id: string): Promise<Interview | undefined> {
  const db = await getDB()
  return db.get('interviews', id)
}

export async function saveInterview(interview: Interview): Promise<void> {
  const db = await getDB()
  await db.put('interviews', interview)
}

export async function deleteInterview(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('interviews', id)
}

export async function exportInterviews(): Promise<Interview[]> {
  return getAllInterviews()
}

export async function importInterviews(interviews: Interview[]): Promise<number> {
  const db = await getDB()
  const tx = db.transaction('interviews', 'readwrite')
  let imported = 0
  for (const interview of interviews) {
    const existing = await tx.store.get(interview.id)
    if (!existing) {
      await tx.store.add(interview)
      imported++
    }
  }
  await tx.done
  return imported
}
