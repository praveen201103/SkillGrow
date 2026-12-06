import { useState } from 'react';
import type { DailyStudyStat, MonthlyReport, MonthlyWeekBucket } from '../../shared/types.ts';

export function MatchRing({ score, size = 54 }: { score: number; size?: number }) {
  const stroke = 5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;
  const color = score >= 85 ? '#059669' : score >= 70 ? '#0284c7' : '#d97706';

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e7e5e4"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-xs font-bold font-mono-num text-slate-900">{score}%</span>
    </div>
  );
}

export function WeeklyStudyBarChart({ data }: { data: DailyStudyStat[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxMins = Math.max(90, ...data.map((d) => d.minutes));

  return (
    <div className="w-full">
      <div className="flex items-end justify-between gap-2 sm:gap-3 h-48 pt-6 pb-2 px-1">
        {data.map((day, idx) => {
          const heightPct = day.minutes > 0 ? Math.max(8, Math.round((day.minutes / maxMins) * 100)) : 4;
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={day.date}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="relative flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
            >
              {isHovered && (
                <div className="absolute -top-2 z-20 -translate-y-full whitespace-nowrap rounded-xl bg-[#0B0F19] px-2.5 py-1.5 text-[11px] text-white shadow-lg pointer-events-none">
                  <div className="font-semibold">{day.dayLabel} ({day.date.slice(5)})</div>
                  <div className="text-slate-300">
                    {day.minutes}m ({day.hours}h) · {day.xpEarned} XP
                  </div>
                  <div className="text-emerald-300">{day.topSkill}</div>
                </div>
              )}
              <div className="text-[11px] font-mono-num text-slate-500 mb-1.5">
                {day.minutes > 0 ? `${day.hours}h` : '—'}
              </div>
              <div className="w-full max-w-[44px] h-32 flex items-end bg-stone-100 rounded-xl overflow-hidden p-0.5">
                <div
                  className={`w-full rounded-lg transition-all duration-300 ${
                    day.minutes === 0
                      ? 'bg-stone-200'
                      : isHovered
                        ? 'bg-emerald-600'
                        : 'bg-emerald-500'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
              <div className="mt-2 text-xs font-medium text-slate-600">{day.dayLabel}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ScoreTrendChart({
  history,
}: {
  history: { testId: string; title: string; date: string; scorePct: number }[];
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (history.length === 0) {
    return (
      <div className="h-44 flex items-center justify-center text-sm text-slate-400">
        Complete a test to see score progression
      </div>
    );
  }

  const width = 560;
  const height = 180;
  const padX = 36;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = history.map((item, idx) => {
    const x = history.length === 1 ? width / 2 : padX + (idx / (history.length - 1)) * innerW;
    const y = padY + ((100 - item.scorePct) / 100) * innerH;
    return { ...item, x, y };
  });

  const polylinePts = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPts =
    points.length > 1
      ? `${points[0].x},${height - padY} ${polylinePts} ${points[points.length - 1].x},${height - padY}`
      : '';

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible">
        <defs>
          <linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#059669" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[25, 50, 75, 100].map((tick) => {
          const y = padY + ((100 - tick) / 100) * innerH;
          return (
            <g key={tick}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#e7e5e4" strokeDasharray="3 3" />
              <text x={4} y={y + 4} className="fill-slate-400 text-[10px] font-mono-num">
                {tick}%
              </text>
            </g>
          );
        })}

        {areaPts && <polygon points={areaPts} fill="url(#scoreAreaGrad)" />}
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#059669"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePts}
          />
        )}

        {points.map((pt, idx) => (
          <g
            key={pt.testId}
            onMouseEnter={() => setHoverIdx(idx)}
            onMouseLeave={() => setHoverIdx(null)}
            className="cursor-pointer"
          >
            <circle
              cx={pt.x}
              cy={pt.y}
              r={hoverIdx === idx ? 7 : 5}
              fill="#ffffff"
              stroke="#059669"
              strokeWidth="2.5"
            />
            <text
              x={pt.x}
              y={height - 4}
              textAnchor="middle"
              className="fill-slate-500 text-[10px]"
            >
              {pt.date}
            </text>
            <text
              x={pt.x}
              y={pt.y - 11}
              textAnchor="middle"
              className="fill-slate-800 text-[11px] font-semibold font-mono-num"
            >
              {pt.scorePct}%
            </text>
          </g>
        ))}
      </svg>

      {hoverIdx !== null && points[hoverIdx] && (
        <div className="mt-1 text-xs text-slate-600 bg-stone-50 border border-stone-200 rounded-xl px-3 py-1.5 flex items-center justify-between">
          <span className="font-medium truncate mr-2">{points[hoverIdx].title}</span>
          <span className="font-mono-num font-semibold text-emerald-700">
            {points[hoverIdx].scorePct}% ({points[hoverIdx].date})
          </span>
        </div>
      )}
    </div>
  );
}

export function WeeklyTrajectoryChart({ weeks }: { weeks: MonthlyWeekBucket[] }) {
  const maxHours = Math.max(10, ...weeks.map((w) => w.hours));

  return (
    <div className="grid grid-cols-4 gap-3 pt-4">
      {weeks.map((w) => {
        const barHeight = Math.max(12, Math.round((w.hours / maxHours) * 100));
        return (
          <div key={w.weekLabel} className="flex flex-col items-center bg-stone-50 border border-stone-200 rounded-2xl p-3">
            <div className="text-xs font-semibold text-slate-800">{w.weekLabel}</div>
            <div className="text-[11px] text-slate-400 mb-3 text-center">{w.dateRange}</div>
            <div className="w-full h-28 flex items-end justify-center gap-2">
              <div className="flex flex-col items-center h-full justify-end">
                <span className="text-[11px] font-mono-num text-sky-700 font-semibold mb-1">
                  {w.hours}h
                </span>
                <div className="w-8 bg-stone-200/70 rounded-t-md h-20 flex items-end overflow-hidden">
                  <div
                    className="w-full bg-sky-500 rounded-t-md transition-all"
                    style={{ height: `${barHeight}%` }}
                  />
                </div>
              </div>
              <div className="flex flex-col items-center h-full justify-end">
                <span className="text-[11px] font-mono-num text-emerald-700 font-semibold mb-1">
                  {w.avgTestScore}%
                </span>
                <div className="w-8 bg-stone-200/70 rounded-t-md h-20 flex items-end overflow-hidden">
                  <div
                    className="w-full bg-emerald-500 rounded-t-md transition-all"
                    style={{ height: `${Math.max(12, w.avgTestScore)}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="mt-2.5 flex items-center gap-2 text-[11px] text-slate-500">
              <span>{w.xpEarned} XP</span>
              <span>·</span>
              <span>{w.lessonsCompleted} lessons</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ConsistencyHeatmap({ days }: { days: MonthlyReport['dailyHeatmap'] }) {
  const [hovered, setHovered] = useState<MonthlyReport['dailyHeatmap'][number] | null>(null);

  const colorMap: Record<0 | 1 | 2 | 3 | 4, string> = {
    0: 'bg-stone-100 border-stone-200',
    1: 'bg-emerald-100 border-emerald-200',
    2: 'bg-emerald-300 border-emerald-400',
    3: 'bg-emerald-500 border-emerald-600',
    4: 'bg-emerald-700 border-emerald-800',
  };

  return (
    <div>
      <div className="grid grid-cols-10 gap-2">
        {days.map((d) => (
          <div
            key={d.date}
            onMouseEnter={() => setHovered(d)}
            onMouseLeave={() => setHovered(null)}
            className={`aspect-square rounded-lg border transition-transform hover:scale-105 cursor-pointer flex items-center justify-center text-[10px] font-mono-num ${
              colorMap[d.intensity]
            } ${d.intensity >= 3 ? 'text-white' : 'text-slate-500'}`}
            title={`${d.date}: ${d.minutes} mins`}
          >
            {d.date.slice(8)}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <div>
          {hovered ? (
            <span>
              <strong className="text-slate-800">{hovered.date}</strong>: {hovered.minutes} minutes studied
            </span>
          ) : (
            <span>Hover any day tile to inspect study minutes</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span key={lvl} className={`w-3 h-3 rounded-sm border ${colorMap[lvl]}`} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
