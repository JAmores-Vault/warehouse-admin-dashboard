import { act, renderHook, screen } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { ThemeModeProvider } from '../theme/ThemeModeProvider'
import { createSavedList } from './savedList'
import { useSavedList } from './useSavedList'

interface Note {
  id: string
}

const createNotes = (storageKey: string) =>
  createSavedList<Note>({
    storageKey,
    backupKey: `${storageKey}.backup`,
    itemName: 'note',
    isItem: (value): value is Note => typeof value === 'object' && value !== null && 'id' in value,
    createSeed: () => [{ id: 'sample' }],
  })

const STORAGE_KEY = 'test.notes'
const notes = createNotes(STORAGE_KEY)
const otherNotes = createNotes('test.other-notes')
const first: Note = { id: 'a' }
const second: Note = { id: 'b' }
const third: Note = { id: 'c' }

const renderNotes = () => renderHook(() => useSavedList(notes), { wrapper: ThemeModeProvider })
const readSaved = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
const blockSaving = () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('blocked')
  })
}

beforeEach(() => localStorage.setItem(STORAGE_KEY, JSON.stringify([first])))

test('saves the sample items on the first visit', () => {
  localStorage.clear()
  const { result } = renderNotes()
  expect(result.current.items).toEqual([{ id: 'sample' }])
  expect(readSaved()).toEqual([{ id: 'sample' }])
})

test('builds quick successive changes on each other and saves them', () => {
  const { result } = renderNotes()
  let isSaved = false
  act(() => {
    result.current.change((items) => [...items, second])
    isSaved = result.current.change((items) => [...items, third])
  })
  expect(isSaved).toBe(true)
  expect(result.current.items).toEqual([first, second, third])
  expect(readSaved()).toEqual([first, second, third])
})

describe('when another tab changes the list', () => {
  const changeInOtherTab = (key: string, newValue: string | null) =>
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key, newValue }))
    })

  test('shows the change without writing it back, then builds on it', () => {
    const { result } = renderNotes()
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    changeInOtherTab(STORAGE_KEY, JSON.stringify([second]))
    expect(result.current.items).toEqual([second])
    expect(setItem).not.toHaveBeenCalled()

    act(() => {
      result.current.change((items) => [...items, third])
    })
    expect(readSaved()).toEqual([second, third])
  })

  test.each([
    ['another list', 'test.other-notes', '[{"id":"b"}]'],
    ['unreadable data', STORAGE_KEY, '{oops'],
    ['cleared data', STORAGE_KEY, null],
  ])('ignores %s', (_, key, newValue) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { result } = renderNotes()
    changeInOtherTab(key, newValue)
    expect(result.current.items).toEqual([first])
  })
})

test('keeps the change on screen, reports failure, and warns when saving is blocked', async () => {
  const { result } = renderNotes()
  blockSaving()
  let isSaved = true
  act(() => {
    isSaved = result.current.change((items) => [...items, second])
  })
  expect(isSaved).toBe(false)
  expect(result.current.items).toEqual([first, second])
  expect(await screen.findByText(/Changes can't be saved in this browser/)).toBeInTheDocument()
})

test('shows one warning, not one per list, when nothing can be saved', async () => {
  blockSaving()
  renderHook(() => [useSavedList(notes), useSavedList(otherNotes)], { wrapper: ThemeModeProvider })
  expect(await screen.findAllByText(/Changes can't be saved in this browser/)).toHaveLength(1)
})
