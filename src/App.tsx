import { useCollaborativeSession } from "./hooks/useCollaborativeSession";
import UserList from "./components/UserList";
import Counter from "./components/Counter";
import Chat from "./components/Chat";

export default function App() {
    const {
        userId,
        userName,
        users,
        messages,
        counter,
        sendMessage,
        deleteMessage,
        updateCounter,
        markTyping,
    } = useCollaborativeSession();

    // typing users (exclude current user)
    const typingUsers = users.filter((u) => u.typing && u.id !== userId).map((u) => u.name);

    return (
        <div style={{ fontFamily: "Inter, system-ui, sans-serif", padding: 16, display: "grid", gridTemplateColumns: "320px 1fr", gap: 16, minHeight: "100vh" }}>
            <aside style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8 }}>
                <h3>Users</h3>
                <div style={{ marginBottom: 12 }}>
                    <strong>You:</strong> {userName}
                </div>

                <UserList users={users} meId={userId} />

                <div style={{ marginTop: 12 }}>
                    <Counter counter={counter} updateCounter={updateCounter} />
                </div>
            </aside>

            <main style={{ border: "1px solid #ddd", padding: 12, borderRadius: 8, display: "flex", flexDirection: "column" }}>
                <h2>Collaboration Chat</h2>
                <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                    <Chat
                        messages={messages}
                        meId={userId}
                        sendMessage={sendMessage}
                        deleteMessage={deleteMessage}
                        markTyping={markTyping}
                        typingUsers={typingUsers}
                    />
                </div>
            </main>
        </div>
    );
}
