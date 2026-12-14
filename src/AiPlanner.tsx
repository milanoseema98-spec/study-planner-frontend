import { useState, type ChangeEvent } from "react";

type PlanItem = { date: string; subject: string; topic: string; hours: number };

const colors = ["#2563eb", "#16a34a", "#9333ea", "#ea580c", "#db2777", "#0891b2"];

export default function AiPlanner() {
  const [form, setForm] = useState({ subjects: "", examDate: "", hours: 3 });
  const [plan, setPlan] = useState<PlanItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const change = (e: ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const generate = async () => {
    if (!form.subjects || !form.examDate) {
      setError("Please enter your subjects and exam date.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ ...form, hours: Number(form.hours) }),
      });
      if (!res.ok) throw new Error((await res.text()) || "Server error " + res.status);
      setPlan(await res.json());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const days = [...new Set(plan.map((p) => p.date))];
  const subjects = [...new Set(plan.map((p) => p.subject))];

  return (
    <div>
      <h2>AI Study Planner</h2>

      <div style={{ display: "grid", gap: 12 }}>
        <input name="subjects" placeholder="Maths, DSP, VLSI" value={form.subjects} onChange={change} />
        <input name="examDate" type="date" value={form.examDate} onChange={change} />
        <input name="hours" type="number" min="1" max="12" value={form.hours} onChange={change} />
        <button onClick={generate} disabled={loading}>
          {loading ? "Generating..." : "Generate Plan"}
        </button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <div style={{ display: "grid", gap: 16, marginTop: 24, gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
        {days.map((day, i) => (
          <div key={day} style={{ border: "1px solid rgba(128,128,128,0.3)", borderRadius: 12, padding: 16 }}>
            <strong>
              Day {i + 1} · {new Date(day).toLocaleDateString("en-IN", { day: "numeric", month: "short", weekday: "short" })}
            </strong>

            {plan.filter((p) => p.date === day).map((p, j) => (
              <div key={j} style={{ marginTop: 12 }}>
                <span style={{ background: colors[subjects.indexOf(p.subject) % colors.length], color: "#fff", borderRadius: 20, padding: "2px 10px", fontSize: 13 }}>
                  {p.subject}
                </span>
                <span style={{ float: "right", fontSize: 13 }}>{p.hours} hrs</span>
                <input
  style={{ marginTop: 6, width: "100%", boxSizing: "border-box" }}
  value={p.topic}
  onChange={(e) =>
    setPlan(plan.map((x) => (x === p ? { ...x, topic: e.target.value } : x)))
  }
/>

              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
