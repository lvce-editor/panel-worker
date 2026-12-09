// Titles reported by side bar views, including updates that arrive before the view is committed.
const titles = new Map<number, string>()

export const set = (childUid: number, title: string): void => {
  titles.set(childUid, title)
}

export const get = (childUid: number): string | undefined => {
  return titles.get(childUid)
}

export const remove = (childUid: number): void => {
  titles.delete(childUid)
}
