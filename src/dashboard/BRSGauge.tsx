import React from 'react';

interface BRSGaugeProps {
  score: number;
  size?: number;
}

const BRSGauge: React.FC<BRSGaugeProps> = ({ score, size = 200 }) => {
  // Clamp score between 0-100
  const normalizedScore = Math.max(0, Math.min(100, score));

  // Determine status and color
  const getStatus = (score: number) => {
    if (score >= 90) return { text: '매우 안전', color: '#10b981' };
    if (score >= 70) return { text: '안전', color: '#10b981' };
    if (score >= 50) return { text: '주의', color: '#f59e0b' };
    return { text: '위험', color: '#ef4444' };
  };

  const status = getStatus(normalizedScore);

  // Calculate gauge angle (180 degrees = semicircle)
  const angle = (normalizedScore / 100) * 180;

  const radius = size / 2 - 20;
  const centerX = size / 2;
  const centerY = size / 2;

  // Create gradient stops for gauge background
  const gradientId = `gauge-gradient-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size * 0.85} viewBox={`0 0 ${size} ${size * 0.85}`}>
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>

        {/* Background arc */}
        <path
          d={`M ${centerX - radius} ${centerY} A ${radius} ${radius} 0 0 1 ${centerX + radius} ${centerY}`}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Colored arc based on score */}
        <path
          d={`M ${centerX - radius} ${centerY} A ${radius} ${radius} 0 0 1 ${centerX + radius} ${centerY}`}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${(normalizedScore / 100) * Math.PI * radius} ${Math.PI * radius}`}
        />

        {/* Needle */}
        <g transform={`rotate(${angle - 180} ${centerX} ${centerY})`}>
          <line
            x1={centerX}
            y1={centerY}
            x2={centerX + radius - 10}
            y2={centerY}
            stroke={status.color}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle
            cx={centerX}
            cy={centerY}
            r="8"
            fill={status.color}
          />
        </g>

        {/* Score text */}
        <text
          x={centerX}
          y={centerY + 50}
          textAnchor="middle"
          className="text-4xl font-bold"
          fill="#111827"
        >
          {Math.round(normalizedScore)}
        </text>
      </svg>

      <div className="mt-6 text-center">
        <div className="text-sm font-medium text-gray-500">행동 위험 점수 (BRS)</div>
        <div className="text-lg font-bold mt-1" style={{ color: status.color }}>
          {status.text}
        </div>
      </div>
    </div>
  );
};

export default BRSGauge;
