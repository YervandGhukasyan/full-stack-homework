import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {v4 as uuidv4} from 'uuid'
import type {User, Message, CounterState} from '../types'
import {generateRandomName} from '../utils/generateRandomName'

const CHANNEL_NAME = 'collab-session-v1'

type OutgoingPayload =
    | { type: 'hello'; from: string; name: string; ts: number }
    | { type: 'goodbye'; from: string; ts: number }
    | { type: 'presence'; from: string; name: string; ts: number }
    | { type: 'typing'; from: string; typing: boolean; ts: number }
    | { type: 'message'; message: Message }
    | { type: 'delete-message'; messageId: string; from: string; ts: number }
    | { type: 'counter'; counter: CounterState }
    | { type: 'state-request'; from: string; ts: number }
    | {
    type: 'state-response';
    from: string;
    ts: number;
    state: { users: User[]; messages: Message[]; counter: CounterState }
}

export function useCollaborativeSession() {
    const bcRef = useRef<BroadcastChannel | null>(null)

    const [userId] = useState(() => uuidv4())
    const [userName] = useState(() => generateRandomName())

    const [users, setUsers] = useState<Record<string, User>>(() => ({
        [userId]: {
            id: userId,
            name: userName,
            lastActivity: Date.now(),
            typing: false
        }
    }))
    const [messages, setMessages] = useState<Message[]>([])
    const [counter, setCounter] = useState<CounterState>({
        value: 0,
        lastActorId: null,
        lastActorName: null,
        lastUpdated: null
    })

    //const typingTimeoutRef = useRef<number | null>(null)

    const [lastPing, setLastPing] = useState(0);

    const pingPresence = useCallback(() => {
        const now = Date.now();
        if (now - lastPing > 5000) {
            setLastPing(now);
        }
    }, [lastPing, userId, userName]);

    useEffect(() => {
        const interval = setInterval(pingPresence, 5000);
        return () => clearInterval(interval);
    }, [pingPresence]);

    useEffect(() => {
        const bc = new BroadcastChannel(CHANNEL_NAME)
        bcRef.current = bc

        const send = (payload: OutgoingPayload) => {
            try {
                bc.postMessage(payload as any)
            } catch (err) {
                console.error('broadcast error', err)
            }
        }

        send({type: 'hello', from: userId, name: userName, ts: Date.now()})
        send({type: 'state-request', from: userId, ts: Date.now()})

        const onMessage = (ev: MessageEvent) => {
            const data = ev.data as OutgoingPayload
            if (!data || (data as any).from === userId) return

            switch (data.type) {
                case 'hello':
                    setUsers(prev => ({
                        ...prev,
                        [data.from]: {id: data.from, name: (data as any).name || 'unknown', lastActivity: data.ts}
                    }))
                    send({type: 'presence', from: userId, name: userName, ts: Date.now()})
                    break
                case 'presence':
                    setUsers(prev => ({
                        ...prev,
                        [data.from]: {id: data.from, name: (data as any).name || 'unknown', lastActivity: data.ts}
                    }))
                    break
                case 'goodbye':
                    setUsers(prev => {
                        const copy = {...prev};
                        delete copy[data.from];
                        return copy
                    })
                    break
                case 'typing':
                    setUsers(prev => prev[data.from] ? {
                        ...prev,
                        [data.from]: {...prev[data.from], typing: (data as any).typing, lastActivity: data.ts}
                    } : prev)
                    break
                case 'message':
                    setMessages(prev => prev.some(m => m.id === data.message.id) ? prev : [...prev, data.message].sort((a, b) => a.ts - b.ts))
                    break
                case 'delete-message':
                    setMessages(prev => prev.map(m => (m.id === data.messageId ? {...m, deleted: true} : m)))
                    break
                case 'counter':
                    setCounter(data.counter)
                    break
                case 'state-request':
                    send({
                        type: 'state-response',
                        from: userId,
                        ts: Date.now(),
                        state: {users: Object.values(users), messages, counter}
                    })
                    break
                case 'state-response':
                    setMessages(prev => {
                        const combined = [...prev];
                        data.state.messages.forEach(m => {
                            if (!combined.some(x => x.id === m.id)) combined.push(m)
                        });
                        return combined.sort((a, b) => a.ts - b.ts)
                    })
                    setUsers(prev => {
                        const copy = {...prev};
                        data.state.users.forEach(u => (copy[u.id] = u));
                        return copy
                    })
                    setCounter(prev => (data.state.counter.lastUpdated && (!prev.lastUpdated || data.state.counter.lastUpdated > prev.lastUpdated) ? data.state.counter : prev))
                    break
            }
        }

        bc.addEventListener('message', onMessage)

        const onBeforeUnload = () => {
            try {
                bc.postMessage({type: 'goodbye', from: userId, ts: Date.now()} as any)
            } catch (e) {
                console.error('beforeunload error', e)
            }
        }
        window.addEventListener('beforeunload', onBeforeUnload)

        return () => {
            try {
                bc.postMessage({type: 'goodbye', from: userId, ts: Date.now()} as any)
            } catch (e) {
                console.error('beforeunload error', e)
            }
            bc.removeEventListener('message', onMessage)
            bc.close()
            window.removeEventListener('beforeunload', onBeforeUnload)
        }
    }, [userId, userName, users, messages, counter])

    useEffect(() => {
        const id = setInterval(() => {
            setUsers(prev => ({
                ...prev,
                [userId]: {
                    ...(prev[userId] || {id: userId, name: userName}),
                    lastActivity: Date.now(),
                    typing: prev[userId]?.typing ?? false
                }
            }))
            try {
                bcRef.current?.postMessage({type: 'presence', from: userId, name: userName, ts: Date.now()} as any)
            } catch (e) {
                console.error('presence error', e)
            }
        }, 3000)
        return () => clearInterval(id)
    }, [userId, userName])

    useEffect(() => {
        const id = setInterval(() => {
            setMessages(prev => {
                const now = Date.now()
                let changed = false
                const mapped = prev.map(m => {
                    if (!m.deleted && m.expiresAt && m.expiresAt <= now) {
                        changed = true;
                        return {...m, deleted: true}
                    }
                    return m
                })
                return changed ? mapped : prev
            })
        }, 1000)
        return () => clearInterval(id)
    }, [])

    const send = useCallback((payload: OutgoingPayload) => {
        try {
            bcRef.current?.postMessage(payload as any)
        } catch (err) {
            console.error('send error', err)
        }
    }, [])

    const sendMessage = useCallback((text: string, ttlSeconds?: number) => {
        const msg: Message = {
            id: uuidv4(),
            authorId: userId,
            authorName: userName,
            text,
            ts: Date.now(),
            expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null
        }
        setMessages(prev => [...prev, msg])
        send({type: 'message', message: msg})
    }, [userId, userName, send])

    const deleteMessage = useCallback((messageId: string) => {
        setMessages(prev => prev.map(m => (m.id === messageId ? {...m, deleted: true} : m)));
        send({type: 'delete-message', messageId, from: userId, ts: Date.now()})
    }, [userId, send])

    const updateCounter = useCallback((delta: number) => {
        setCounter(prev => {
            const updated: CounterState = {
                value: prev.value + delta,
                lastActorId: userId,
                lastActorName: userName,
                lastUpdated: Date.now()
            };
            send({type: 'counter', counter: updated});
            return updated
        })
    }, [userId, userName, send])

    const markTyping = useCallback((typing: boolean) => {
        setUsers(prev => ({
            ...prev,
            [userId]: {...(prev[userId] || {id: userId, name: userName}), typing, lastActivity: Date.now()}
        }));
        send({type: 'typing', from: userId, typing, ts: Date.now()})
    }, [userId, userName, send])

    const usersArray = useMemo(() => Object.values(users).sort((a, b) => b.lastActivity - a.lastActivity), [users])

    return {
        userId,
        userName,
        users: usersArray,
        messages,
        counter,
        sendMessage,
        deleteMessage,
        updateCounter,
        markTyping
    }
}