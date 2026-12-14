import { useState } from "react";

type Msg = { role: "user" | "model"; text: string };

export default function AiChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const next: Msg[] = [...messages, { role: "user", text }];
    setMessages(next);
    setInput("");
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(next.slice(-109)),
      });
      if (!res.ok) throw new Error("Error " + res.status);
      const reply = await res.text();
      setMessages([...next, { role: "model", text: reply }]);
    } catch (e) {
      setMessages(messages);
      setInput(text);
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", right: 20, bottom: 20, zIndex: 1000 }}>
      {open && (
        <div style={{ width: 320, height: 420, display: "flex", flexDirection: "column", background: "#fff", color: "#111", border: "1px solid #ccc", borderRadius: 12, marginBottom: 10, padding: 12, boxShadow: "0 8px 24px rgba(0,0,0,0.2)" }}>
          <strong>🤖 Study Assistant</strong>
          <div style={{ flex: 1, overflowY: "auto", margin: "10px 0" }}>
            {messages.map((m, i) => (
              <div key={i} style={{ textAlign: m.role === "user" ? "right" : "left", margin: "6px 0" }}>
                <span style={{ display: "inline-block", whiteSpace: "pre-wrap", textAlign: "left", padding: "8px 12px", borderRadius: 12, background: m.role === "user" ? "#2563eb" : "#eee", color: m.role === "user" ? "#fff" : "#111" }}>
                  {m.text}
                </span>
              </div>
            ))}
            {loading && <p>Typing...</p>}
            {error && <p style={{ color: "red" }}>{error}</p>}
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <input style={{ flex: 1, minWidth: 0 }} value={input} placeholder="Ask a doubt..."
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()} />
            <button onClick={send} disabled={loading}>Send</button>
          </div>
        </div>
      )}
      <button style={{ float: "right", fontSize: 22, borderRadius: 30, padding: "10px 16px" }} onClick={() => setOpen(!open)}>
        {open ? "✖" : "💬"}
      </button>
    </div>
  );
}