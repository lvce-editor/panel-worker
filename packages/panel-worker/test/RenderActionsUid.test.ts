import { expect, test } from '@jest/globals'
import type { PanelState } from '../src/parts/PanelState/PanelState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { renderActionsUid } from '../src/parts/RenderActionsUid/RenderActionsUid.ts'

test.each([
  ['changes', 5, 9],
  ['is unchanged', 5, 5],
  ['starts from no mounted viewlet', 0, 8],
])(
  'renderActionsUid never disposes an actions uid when it %s, because the replaced child disposes its own root',
  (_label, oldActionsUid, newActionsUid) => {
    const oldState: PanelState = {
      ...createDefaultState(),
      actionsUid: oldActionsUid,
      initial: false,
    }
    const newState: PanelState = {
      ...createDefaultState(),
      actionsUid: newActionsUid,
      initial: false,
    }

    expect(renderActionsUid(oldState, newState)).toStrictEqual([])
  },
)
