import { RefreshCw, Wifi, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type ConnectionState = "connected" | "connecting" | "disconnected";

interface ConnectionStatusProps {
  status: ConnectionState;
  lastUpdate?: number;
  onReconnect?: () => void;
}

export function ConnectionStatus({
  status,
  lastUpdate,
  onReconnect,
}: ConnectionStatusProps) {
  const getStatusVariant = () => {
    switch (status) {
      case "connected":
        return "default";
      case "connecting":
        return "secondary";
      case "disconnected":
        return "destructive";
    }
  };

  const getStatusText = () => {
    switch (status) {
      case "connected":
        return "Connected";
      case "connecting":
        return "Connecting...";
      case "disconnected":
        return "Disconnected";
    }
  };

  const formatTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    
    if (diff < 1000) return "Just now";
    if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <div className="border-b border-border bg-card">
      <div className="h-16 px-4 md:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {status === "connected" ? (
              <Wifi className="h-5 w-5 text-chart-2" data-testid="icon-connected" />
            ) : (
              <WifiOff className="h-5 w-5 text-muted-foreground" data-testid="icon-disconnected" />
            )}
            <Badge
              variant={getStatusVariant()}
              className={status === "connecting" ? "animate-pulse" : ""}
              data-testid="badge-connection-status"
            >
              {getStatusText()}
            </Badge>
          </div>
          
          {lastUpdate && status === "connected" && (
            <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground font-mono">
              <span>Last update:</span>
              <span data-testid="text-last-update">{formatTime(lastUpdate)}</span>
            </div>
          )}
        </div>

        {status === "disconnected" && onReconnect && (
          <Button
            variant="outline"
            size="sm"
            onClick={onReconnect}
            data-testid="button-reconnect"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Reconnect
          </Button>
        )}
      </div>
    </div>
  );
}
