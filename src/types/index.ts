export type User = {
    id: string
    name: string
    lastActivity: number // epoch ms
    typing?: boolean,
}

export type Message = {
    id: string
    authorId: string
    authorName: string
    text: string
    ts: number
    expiresAt?: number | null
    deleted?: boolean
}

export type CounterState = {
    value: number
    lastActorId?: string | null
    lastActorName?: string | null
    lastUpdated?: number | null
}