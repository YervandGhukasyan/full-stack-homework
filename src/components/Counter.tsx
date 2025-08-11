import type { CounterState } from "../types";

type Props = {
    counter: CounterState;
    updateCounter: (delta: number) => void;
};

export default function Counter({ counter, updateCounter }: Props) {
    return (
        <div>
            <h4 style={{ margin: "8px 0" }}>Shared Counter</h4>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button onClick={() => updateCounter(-1)} aria-label="decrement">-</button>
                <div style={{ minWidth: 64, textAlign: "center", fontSize: 20 }}>{counter.value}</div>
                <button onClick={() => updateCounter(1)} aria-label="increment">+</button>
            </div>
            <div style={{ marginTop: 8, fontSize: 12, color: "#444" }}>
                Last: {counter.lastActorName || "—"} @ {counter.lastUpdated ? new Date(counter.lastUpdated).toLocaleTimeString() : "—"}
            </div>
        </div>
    );
}
