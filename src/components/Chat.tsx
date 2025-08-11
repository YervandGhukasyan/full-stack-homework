import { useState} from "react";
import type { JSX } from "react";
import type { Message } from "../types";
import MessageItem from "./MessageItem";
import TypingIndicator from "./TypingIndicator";

type Props = {
    messages: Message[];
    meId: string;
    sendMessage: (text: string, ttlSeconds?: number) => void;
    deleteMessage: (messageId: string) => void;
    markTyping: (typing: boolean) => void;
    typingUsers?: string[]; // optional: names of users typing
};

export default function Chat({
                                 messages,
                                 meId,
                                 sendMessage,
                                 deleteMessage,
                                 markTyping,
                                 typingUsers = [],
                             }: Props): JSX.Element {
    const [text, setText] = useState("");
    const [ttl, setTtl] = useState<number | "">("");

    const submit = () => {
        const trimmed = text.trim();
        if (!trimmed) return;
        sendMessage(trimmed, typeof ttl === "number" && ttl > 0 ? ttl : undefined);
        setText("");
        setTtl("");
        markTyping(false);
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <div style={{ flex: 1, overflow: "auto", border: "1px solid #f0f0f0", padding: 8, borderRadius: 6 }}>
                {messages.length === 0 && <div style={{ color: "#666" }}>No messages yet — say hi!</div>}
                {messages.map((m) => (
                    <MessageItem key={m.id} m={m} isOwn={m.authorId === meId} onDelete={deleteMessage} />
                ))}
            </div>

            <div style={{ marginTop: 8 }}>
                <TypingIndicator users={typingUsers} />

                <textarea
                    value={text}
                    onChange={(e) => {
                        setText(e.target.value);
                        markTyping(true);
                    }}
                    placeholder="Write a message..."
                    style={{ width: "100%", minHeight: 70, padding: 8 }}
                />

                <div style={{ display: "flex", gap: 8, marginTop: 6, alignItems: "center" }}>
                    <input
                        type="number"
                        min={0}
                        value={ttl as any}
                        placeholder="expire seconds"
                        onChange={(e) => setTtl(e.target.value === "" ? "" : Number(e.target.value))}
                        style={{ width: 140, padding: 6 }}
                    />
                    <button onClick={submit} style={{ padding: "8px 12px" }}>
                        Send
                    </button>
                </div>
            </div>
        </div>
    );
}
