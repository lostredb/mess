import { orpc } from '@/utils/orpc'

export type Chats = NonNullable<
    Awaited<ReturnType<typeof orpc.chats.get.call>>
> 