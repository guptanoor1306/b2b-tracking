import { KanbanBoard } from '@/components/board/KanbanBoard'
import type { ComponentProps } from 'react'

type Props = ComponentProps<typeof KanbanBoard>

/** Board is a client component; render on the server so navigation is not blank until JS loads. */
export function KanbanBoardClient(props: Props) {
  return <KanbanBoard {...props} />
}