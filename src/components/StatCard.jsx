import { useEffect, useState } from 'react';

export default function StatCard({ label, value }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let f, s;
    const to = Number(value) || 0;
    const step = (t) => {
      s ??= t;
      const p = Math.min((t - s) / 700, 1);
      setN(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) f = requestAnimationFrame(step);
    };
    f = requestAnimationFrame(step);
    return () => cancelAnimationFrame(f);
  }, [value]);
  return (
    <div className='stat'>
      <div className='stat-info'>
        <span>{label}</span>
        <b>{n}</b>
      </div>
      <div className='stat-badge' aria-hidden='true'>
        <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
          <path d='M22 12h-4l-3 9L9 3l-3 9H2' />
        </svg>
      </div>
    </div>
  );
}
