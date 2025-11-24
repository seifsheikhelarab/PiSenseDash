import { Card } from "@/components/ui/card";

interface DistanceCounterProps {
  distance: number;
}

export function DistanceCounter({ distance }: DistanceCounterProps) {
  return (
    <Card className="p-6 md:p-8 flex flex-col items-center justify-center min-h-[320px] md:min-h-[400px]">
      <div className="text-sm font-medium uppercase tracking-wide text-muted-foreground mb-8">
        Distance
      </div>
      
      <div className="flex flex-col items-center justify-center flex-1">
        <div className="text-6xl md:text-7xl font-bold tabular-nums font-mono mb-2" data-testid="text-distance-value">
          {distance.toFixed(2)}
        </div>
        <div className="text-lg opacity-70">meters</div>
      </div>

      <div className="w-full mt-8 pt-6 border-t border-border">
        <div className="flex justify-between items-center text-xs text-muted-foreground">
          <span className="uppercase tracking-wide">Total</span>
          <span className="font-mono">{(distance / 1000).toFixed(3)} km</span>
        </div>
      </div>
    </Card>
  );
}
