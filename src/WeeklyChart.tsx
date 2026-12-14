type Session = { studyDate: string; minutes: number };

const key = (d: Date) => d.toLocaleDateString('en-CA'); // YYYY-MM-DD

export default function WeeklyChart({ sessions }: { sessions: Session[] }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const total = sessions
      .filter(s => s.studyDate === key(d))
      .reduce((sum, s) => sum + s.minutes, 0);
    return {
      id: key(d),
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      hours: total / 60,
    };
  });
  const max = Math.max(1, ...days.map(d => d.hours));

  return (
    <div>
      <h3>Weekly Study Hours</h3>
      <div style={{ display: 'flex', gap: 8, height: 180 }}>
        {days.map(d => (
          <div key={d.id} style={{ flex: 1, display: 'flex', flexDirection: 'column',
            justifyContent: 'flex-end', alignItems: 'center' }}>
            <small>{d.hours.toFixed(1)}h</small>
            <div style={{ width: '100%', height: (d.hours / max) * 130,
              background: '#6366f1', borderRadius: 6 }} />
            <small>{d.label}</small>
          </div>
        ))}
      </div>
    </div>
  );
}