import { describe, expect, test, vi } from 'vitest'
import { createSavedList } from './savedList'

interface Note {
  id: string
  text: string
}

const STORAGE_KEY = 'test.notes'
const BACKUP_KEY = 'test.notes.backup'
const TODAY = '2026-03-01'

const isNote = (value: unknown): value is Note =>
  typeof value === 'object' && value !== null && 'id' in value && 'text' in value

const notes = createSavedList<Note>({
  storageKey: STORAGE_KEY,
  backupKey: BACKUP_KEY,
  itemName: 'note',
  isItem: isNote,
  createSeed: (today) => [{ id: 'sample', text: `Written on ${today}` }],
})

const first: Note = { id: 'a', text: 'First' }
const second: Note = { id: 'b', text: 'Second' }
const sample: Note = { id: 'sample', text: 'Written on 2026-03-01' }

const silenceWarnings = () => vi.spyOn(console, 'warn').mockImplementation(() => {})
const blockSaving = () =>
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked')
  })

describe('loading', () => {
  test('starts with the sample items for the given day', () => {
    expect(notes.load(TODAY)).toEqual([sample])
  })

  test('returns what was saved, even an empty list', () => {
    expect(notes.save([first, second])).toBe(true)
    expect(notes.load(TODAY)).toEqual([first, second])
    notes.save([])
    expect(notes.load(TODAY)).toEqual([])
  })

  test('drops invalid and repeated entries, and backs up the original text', () => {
    const warn = silenceWarnings()
    const saved = JSON.stringify([first, { id: 'broken' }, { ...first, text: 'Again' }, second])
    localStorage.setItem(STORAGE_KEY, saved)

    expect(notes.load(TODAY)).toEqual([first, second])
    expect(localStorage.getItem(BACKUP_KEY)).toBe(saved)
    expect(warn).toHaveBeenCalledExactlyOnceWith('Ignored 2 saved note(s) that were not valid.')
  })

  test.each(['{oops', '{"id":"a"}', '[null]'])('uses the sample items and keeps a backup of %s', (saved) => {
    silenceWarnings()
    localStorage.setItem(STORAGE_KEY, saved)
    expect(notes.load(TODAY)).toEqual([sample])
    expect(localStorage.getItem(BACKUP_KEY)).toBe(saved)
  })

  test('uses the sample items when storage is blocked', () => {
    silenceWarnings()
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(notes.load(TODAY)).toEqual([sample])
  })

  test('still works when the backup cannot be made', () => {
    silenceWarnings()
    localStorage.setItem(STORAGE_KEY, JSON.stringify([first, null]))
    blockSaving()
    expect(notes.load(TODAY)).toEqual([first])
  })
})

test('reports failure instead of throwing when saving is blocked', () => {
  const warn = silenceWarnings()
  blockSaving()
  expect(notes.save([first])).toBe(false)
  expect(warn).toHaveBeenCalledOnce()
})
