import type { User } from "../types";

type Props = {
    users: User[];
    meId?: string;
};

export default function UserList({ users, meId }: Props) {
    return (
        <div>
            <h3 style={{ marginTop: 0 }}>Users</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {users.map((u) => (
                    <li
                        key={u.id}
                        style={{
                            padding: 8,
                            borderBottom: "1px solid #f0f0f0",
                            display: "flex",
                            flexDirection: "column",
                        }}
                    >
                        <div style={{ fontWeight: 600 }}>
                            {u.name}{" "}
                            {u.id === meId ? (
                                <span style={{ fontWeight: 500, color: "#666" }}>(you)</span>
                            ) : null}
                        </div>
                        <div style={{ fontSize: 12, color: "#666" }}>
                            Last: {new Date(u.lastActivity).toLocaleTimeString()}{" "}
                            {u.typing ? " • typing…" : ""}
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
