// 0..1 の割合を受け取って進捗バーを描画する。

export function ProgressBar({ value }: { value: number }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="muted" style={{ fontSize: 12, marginTop: 6, textAlign: 'right' }}>
        {pct}%
      </div>
    </div>
  );
}
