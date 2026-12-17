import * as Assert from '../Assert/Assert.ts'
import * as Id from '../Id/Id.ts'
import * as Logger from '../Logger/Logger.ts'

type ListenerFunction<Args extends readonly unknown[] = readonly unknown[]> = (...args: Args) => unknown

export const state: Record<number, ListenerFunction | undefined> = Object.create(null)

export const register = <Args extends readonly unknown[]>(listener: ListenerFunction<Args>): number => {
  const id = Id.create()
  state[id] = listener as ListenerFunction
  return id
}

export const execute = (id: number, ...args: readonly unknown[]): unknown => {
  Assert.number(id)
  const listener = state[id]
  if (!listener) {
    Logger.warn(`listener with id ${id} not found`)
    return
  }
  return listener(...args)
}

export const unregister = (id: number): void => {
  delete state[id]
}
