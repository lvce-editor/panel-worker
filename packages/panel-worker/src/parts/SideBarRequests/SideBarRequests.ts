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
