import { Card } from "@/components/ui/card";

interface SpeedGaugeProps {
  speed: number;
  maxSpeed?: number;
}

export function SpeedGauge({ speed, maxSpeed = 120 }: SpeedGaugeProps) {
  const percentage = Math.min((speed / maxSpeed) * 100, 100);
  const rotation = (percentage / 100) * 270 - 135;

  return (
    <Card className="p-6 md:p-8 flex flex-col items-center justify-center min-h-[320px] md:min-h-[400px]">
      <div className="text-sm font-medium uppercase tracking-wide text-muted-foreground mb-4">
        Speed
      </div>
      
      <div className="relative w-full max-w-[280px] aspect-square">
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full"
        >
          <circle
            cx="100"
            cy="100"
            r="85"
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth="12"
            strokeDasharray="534"
            strokeDashoffset="67"
            transform="rotate(135 100 100)"
          />
          
          <circle
            cx="100"
            cy="100"
            r="85"
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="12"
            strokeDasharray="534"
            strokeDashoffset={534 - (percentage / 100) * 400.5 + 67}
            strokeLinecap="round"
            transform="rotate(135 100 100)"
            className="transition-all duration-500"
          />

          <line
            x1="100"
            y1="100"
            x2="100"
            y2="30"
            stroke="hsl(var(--foreground))"
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${rotation} 100 100)`}
            className="transition-transform duration-500"
          />
          
          <circle
            cx="100"
            cy="100"
            r="8"
            fill="hsl(var(--foreground))"
          />
        </svg>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-6xl md:text-7xl font-bold tabular-nums font-mono" data-testid="text-speed-value">
            {speed.toFixed(0)}
          </div>
        </div>
      </div>

      <div className="text-lg mt-4 opacity-70">km/h</div>
      
      <div className="flex justify-between w-full max-w-[280px] mt-4 text-xs text-muted-foreground font-mono">
        <span>0</span>
        <span>{maxSpeed / 2}</span>
        <span>{maxSpeed}</span>
      </div>
    </Card>
  );
}
