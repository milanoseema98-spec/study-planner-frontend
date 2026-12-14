import { useState } from "react";

type Q = { question: string; answer: string };

export default function Quiz() {
  const [file, setFile] = useState<File | null>(null);
  const [unit, setUnit] = useState("");
  const [count, setCount] = useState(10);
  const [list, setList] = useState<Q[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!file) {
      setError("Please choose your PDF.");
      return;
    }
    setLoading(true);
    setError("");
    const data = new FormData();
    data.append("file", file);
    data.append("count", String(count));
    data.append("unit", unit);
    try {
      const res = await fetch("/api/ai-quiz", {
        method: "POST",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        body: data,
      });
      if (!res.ok) throw new Error((await res.text()) || "Server error " + res.status);
      setList(await res.json());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>2 Mark Questions</h2>
      <div style={{ display: "grid", gap: 12 }}>
        <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <input placeholder="Unit or topic (optional)" value={unit} onChange={(e) => setUnit(e.target.value)} />
        <input type="number" min="1" max="30" value={count} onChange={(e) => setCount(Number(e.target.value))} />
        <button onClick={generate} disabled={loading}>{loading ? "Generating..." : "Get 2 Mark Questions"}</button>
      </div>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <div className="cards">
        {list.map((q, i) => (
          <div key={i} className="box">
            <span className="num">{i + 1}</span>
            <strong>{q.question}</strong>
            <details>
              <summary>Show answer</summary>
              <p style={{ whiteSpace: "pre-wrap" }}>{q.answer}</p>
            </details>
          </div>
        ))}
      </div>
    </div>
  );
}