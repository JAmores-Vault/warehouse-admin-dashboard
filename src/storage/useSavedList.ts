import { App } from 'antd'
import dayjs from 'dayjs'
import { useCallback, useEffect, useRef, useState } from 'react'
import { toIsoDate } from '../data/dates'
import type { SavedList } from './savedList'

const NOT_SAVED_WARNING = {
  // A fixed key replaces the previous warning instead of stacking up. All lists share it.
  key: 'changes-not-saved',
  content: "Changes can't be saved in this browser. They will be lost when you reload.",
}

function useOtherTabChanges<Item>(list: SavedList<Item>, onChange: (items: Item[]) => void): void {
  useEffect(() => {
    // The browser sends this event only for changes made in other tabs.
    const handleStorage = ({ key, newValue }: StorageEvent) => {
      if (key !== list.storageKey || newValue === null) return
      const items = list.parse(newValue)
      if (items) onChange(items)
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [list, onChange])
}

interface SavedListState<Item> {
  items: readonly Item[]
  /** Returns whether the change was saved. The visitor is warned when it was not. */
  change: (update: (items: readonly Item[]) => readonly Item[]) => boolean
}

/** Keeps a saved list in state, in storage, and in step with other tabs. */
export function useSavedList<Item>(list: SavedList<Item>): SavedListState<Item> {
  const [items, setItems] = useState<readonly Item[]>(() => list.load(toIsoDate(dayjs())))
  // The newest list, so changes made before the next render build on each other.
  const latest = useRef(items)
  const { message } = App.useApp()

  const show = useCallback((next: readonly Item[]) => {
    latest.current = next
    setItems(next)
  }, [])

  const save = useCallback(
    (next: readonly Item[]) => {
      const isSaved = list.save(next)
      if (!isSaved) message.warning(NOT_SAVED_WARNING)
      return isSaved
    },
    [list, message],
  )

  // Keeps the sample items from the first visit, so their dates stay put.
  useEffect(() => {
    save(latest.current)
  }, [save])

  useOtherTabChanges(list, show)

  const change = useCallback(
    (update: (items: readonly Item[]) => readonly Item[]) => {
      const next = update(latest.current)
      show(next)
      return save(next)
    },
    [show, save],
  )

  return { items, change }
}
