"use client";

type ActivityChartProps = {
  labels: string[];
  inquiries: number[];
  bookings: number[];
};

function smoothPath(points: { x: number; y: number }[]) {
  if (points.length < 2) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export default function ActivityChart({ labels, inquiries, bookings }: ActivityChartProps) {
  const width = 560;
  const height = 220;
  const pad = { l: 36, r: 8, t: 28, b: 28 };
  const max = Math.max(1, ...inquiries, ...bookings);
  const niceMax = Math.max(4, Math.ceil(max / 4) * 4);
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;

  const xAt = (index: number) =>
    labels.length <= 1 ? pad.l + innerW / 2 : pad.l + (index / (labels.length - 1)) * innerW;
  const yAt = (value: number) => pad.t + innerH - (value / niceMax) * innerH;

  const inquiryPoints = inquiries.map((value, index) => ({ x: xAt(index), y: yAt(value) }));
  const bookingPoints = bookings.map((value, index) => ({ x: xAt(index), y: yAt(value) }));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((step) => Math.round(niceMax * step));

  let peak = 0;
  inquiries.forEach((value, index) => {
    if (value >= inquiries[peak]) peak = index;
  });
  const peakPoint = inquiryPoints[peak];
  const showPeak = inquiries[peak] > 0 && peakPoint;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full" role="img" aria-label="Inquiries and bookings">
      {ticks.map((tick) => (
        <g key={tick}>
          <line
            x1={pad.l}
            x2={width - pad.r}
            y1={yAt(tick)}
            y2={yAt(tick)}
            stroke="#eceae6"
            strokeWidth="1"
          />
          <text x={pad.l - 8} y={yAt(tick) + 3} textAnchor="end" fontSize="10" fill="#b0b0b0">
            {tick}
          </text>
        </g>
      ))}

      {bookingPoints.length > 1 ? (
        <path d={smoothPath(bookingPoints)} fill="none" stroke="#1a1a1a" strokeWidth="2.2" strokeLinejoin="round" />
      ) : null}
      {inquiryPoints.length > 1 ? (
        <path d={smoothPath(inquiryPoints)} fill="none" stroke="#b8860b" strokeWidth="2.2" strokeLinejoin="round" />
      ) : null}

      {bookingPoints.map((point, index) =>
        bookings.length === 1 ? (
          <circle key={`b-${labels[index]}`} cx={point.x} cy={point.y} r="3.5" fill="#1a1a1a" />
        ) : null
      )}
      {inquiryPoints.map((point, index) =>
        inquiries.length === 1 ? (
          <circle key={`i-${labels[index]}`} cx={point.x} cy={point.y} r="3.5" fill="#b8860b" />
        ) : null
      )}

      {showPeak ? (
        <g>
          <circle cx={peakPoint.x} cy={peakPoint.y} r="4" fill="#b8860b" />
          <rect x={peakPoint.x - 16} y={peakPoint.y - 26} width="32" height="16" rx="5" fill="#ffffff" stroke="#f0ebe3" />
          <text x={peakPoint.x} y={peakPoint.y - 15} textAnchor="middle" fontSize="10" fontWeight="600" fill="#b8860b">
            {inquiries[peak]}
          </text>
        </g>
      ) : null}

      {labels.map((label, index) => (
        <text key={`${label}-${index}`} x={xAt(index)} y={height - 6} textAnchor="middle" fontSize="10" fill="#b0b0b0">
          {label}
        </text>
      ))}
    </svg>
  );
}
