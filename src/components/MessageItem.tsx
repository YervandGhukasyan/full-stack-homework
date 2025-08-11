import type { Message } from "../types";

type Props = {
    m: Message;
    isOwn: boolean;
    onDelete: (id: string) => void;
};

export default function MessageItem({ m, isOwn, onDelete }: Props) {
    return (
        <div style={{ padding: 8, borderBottom: "1px dashed #eee", opacity: m.deleted ? 0.6 : 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <div>
                    <strong>{m.authorName}</strong>
                    <span style={{ marginLeft: 8, fontSize: 12, color: "#666" }}>{new Date(m.ts).toLocaleTimeString()}</span>
                </div>
                <div style={{ fontSize: 12, color: "#777" }}>
                    {m.expiresAt ? `expires ${new Date(m.expiresAt).toLocaleTimeString()}` : ""}
                </div>
            </div>

            <div style={{ marginTop: 6 }}>{m.deleted ? <em>deleted</em> : m.text}</div>

            <div style={{ marginTop: 6 }}>
                {!m.deleted && isOwn && (
                    <button onClick={() => onDelete(m.id)} style={{ fontSize: 12 }}>
                        Delete
                    </button>
                )}
            </div>
        </div>
    );
}
