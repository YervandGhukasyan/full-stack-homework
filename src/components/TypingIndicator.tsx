type Props = {
    users: string[];
};

export default function TypingIndicator({ users }: Props) {
    if (!users || users.length === 0) return null;
    const label = users.length === 1 ? `${users[0]} is typing…` : `${users.join(", ")} are typing…`;
    return <div style={{ fontSize: 12, color: "#777", marginBottom: 6 }}>{label}</div>;
}
