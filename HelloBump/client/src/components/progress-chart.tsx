interface ProgressChartProps {
  percentage: number;
  label: string;
  sublabel: string;
  size?: number;
}

export default function ProgressChart({ 
  percentage, 
  label, 
  sublabel, 
  size = 128 
}: ProgressChartProps) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg 
          className="transform -rotate-90"
          width={size} 
          height={size}
          data-testid="progress-chart"
        >
          {/* Background circle */}
          <circle 
            cx={size / 2} 
            cy={size / 2} 
            r={radius}
            stroke="#f0f0f0" 
            strokeWidth="8" 
            fill="none"
          />
          {/* Progress circle */}
          <circle 
            cx={size / 2} 
            cy={size / 2} 
            r={radius}
            stroke="hsl(330, 100%, 70%)" 
            strokeWidth="8" 
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-300 ease-in-out"
            strokeLinecap="round"
          />
        </svg>
        
        {/* Center content */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <p 
              className="text-2xl font-bold text-primary-pink"
              data-testid="progress-label"
            >
              {label}
            </p>
            <p 
              className="text-xs text-gray-500"
              data-testid="progress-sublabel"
            >
              {sublabel}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
