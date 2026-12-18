// eslint-disable-next-line virtual-dom/no-uncleared-module-state -- one entry per panel/side bar uid; this worker has no view dispose command and these views live as long as the worker
const latestRequestIds = new Map<number, number>()

const counter = { value: 0 }

export const start = (uid: number): number => {
  counter.value++
  const requestId = counter.value
  latestRequestIds.set(uid, requestId)
  return requestId
}

export const isLatest = (uid: number, requestId: number): boolean => {
  return latestRequestIds.get(uid) === requestId
}

export const getLatest = (uid: number): number | undefined => {
  return latestRequestIds.get(uid)
}
