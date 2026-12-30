interface SavedListOptions<Item extends { id: string }> {
  storageKey: string
  /** Holds the last damaged data exactly as it was found, because saving replaces the original. */
  backupKey: string
  /** One item in lower case, such as "shipment". Used in console warnings. */
  itemName: string
  isItem: (value: unknown) => value is Item
  /** Creates the sample items, dated around the given day (YYYY-MM-DD). */
  createSeed: (today: string) => Item[]
}

/** A list kept in the browser's storage. Nothing here throws: problems are logged instead. */
export interface SavedList<Item> {
  storageKey: string
  /** Returns the usable items, or null when there are none. Keeps a copy of damaged data. */
  parse: (saved: string) => Item[] | null
  /** Returns the saved items, or the sample ones when nothing usable is saved. */
  load: (today: string) => Item[]
  /** Returns whether the items were saved. */
  save: (items: readonly Item[]) => boolean
}

function parseEntries<Item extends { id: string }>(
  saved: string,
  { itemName, isItem }: SavedListOptions<Item>,
): { items: Item[]; droppedCount: number } {
  const entries: unknown = JSON.parse(saved)
  if (!Array.isArray(entries)) throw new Error(`The saved ${itemName}s are not a list.`)

  const items = entries
    .filter(isItem)
    .filter(({ id }, index, valid) => valid.findIndex((other) => other.id === id) === index)
  if (entries.length > 0 && items.length === 0) throw new Error(`No saved ${itemName} is usable.`)
  return { items, droppedCount: entries.length - items.length }
}

export function createSavedList<Item extends { id: string }>(options: SavedListOptions<Item>): SavedList<Item> {
  const { storageKey, backupKey, itemName, createSeed } = options

  const backUp = (saved: string): void => {
    try {
      localStorage.setItem(backupKey, saved)
    } catch (error) {
      console.warn(`Could not back up the damaged ${itemName}s.`, error)
    }
  }

  const parse = (saved: string): Item[] | null => {
    try {
      const { items, droppedCount } = parseEntries(saved, options)
      if (droppedCount > 0) {
        console.warn(`Ignored ${droppedCount} saved ${itemName}(s) that were not valid.`)
        backUp(saved)
      }
      return items
    } catch (error) {
      console.warn(`The saved ${itemName}s are damaged and were not used.`, error)
      backUp(saved)
      return null
    }
  }

  const read = (): string | null => {
    try {
      return localStorage.getItem(storageKey)
    } catch (error) {
      console.warn(`Could not read the saved ${itemName}s. Showing the sample ones.`, error)
      return null
    }
  }

  const load = (today: string): Item[] => {
    const saved = read()
    return (saved === null ? null : parse(saved)) ?? createSeed(today)
  }

  const save = (items: readonly Item[]): boolean => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items))
      return true
    } catch (error) {
      console.warn(`Could not save the ${itemName}s. Changes will be lost on reload.`, error)
      return false
    }
  }

  return { storageKey, parse, load, save }
}
