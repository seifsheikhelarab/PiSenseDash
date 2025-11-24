import { useEffect, useState, useCallback, useRef } from "react";
import { SpeedGauge } from "@/components/speed-gauge";
import { DistanceCounter } from "@/components/distance-counter";
import { ConnectionStatus } from "@/components/connection-status";
import { HistoricalChart } from "@/components/historical-chart";
import { AlertsManager } from "@/components/alerts-manager";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocationMap } from "@/components/LocationMap";
import { sensorDataSchema, wsMessageSchema } from "@shared/schema";
import type { SensorData, AlertConfig } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

type ConnectionState = "connected" | "connecting" | "disconnected";

export default function Dashboard() {
  const { toast } = useToast();
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionState>("connecting");
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number | undefined>(undefined);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const lastAlertTimeRef = useRef<{ [key: string]: number }>({});

  const { data: alerts = [] } = useQuery<AlertConfig[]>({
    queryKey: ["/api/alerts"],
    refetchInterval: 5000,
  });

  const checkAlerts = useCallback(
    (data: SensorData) => {
      const now = Date.now();
      const ALERT_COOLDOWN = 30000; // 30 seconds between same alert

      alerts
        .filter((alert) => alert.enabled === 1)
        .forEach((alert) => {
          const value = alert.metric === "speed" ? data.speed : data.distance;
          const alertKey = `${alert.id}-${alert.metric}-${alert.condition}-${alert.threshold}`;

          let triggered = false;
          if (alert.condition === "above" && value > alert.threshold) {
            triggered = true;
          } else if (alert.condition === "below" && value < alert.threshold) {
            triggered = true;
          }

          if (triggered) {
            const lastAlertTime = lastAlertTimeRef.current[alertKey] || 0;
            if (now - lastAlertTime > ALERT_COOLDOWN) {
              lastAlertTimeRef.current[alertKey] = now;
              toast({
                title: "⚠️ Alert Triggered",
                description: `${
                  alert.metric === "speed" ? "Speed" : "Distance"
                } ${alert.condition === "above" ? "exceeds" : "below"} ${
                  alert.threshold
                } ${alert.metric === "speed" ? "km/h" : "m"}`,
                variant: "destructive",
              });
            }
          }
        });
    },
    [alerts, toast]
  );

  const connectWebSocket = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return;
    }

    setConnectionStatus("connecting");

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      setConnectionStatus("connected");
      console.log("WebSocket connected");
    };

    socket.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        const messageResult = wsMessageSchema.safeParse(parsed);

        if (!messageResult.success) {
          console.error("Invalid message format:", messageResult.error);
          return;
        }

        const message = messageResult.data;

        if (message.type === "sensor_data") {
          const sensorResult = sensorDataSchema.safeParse(message.data);

          if (sensorResult.success) {
            setSensorData(sensorResult.data);
            setLastUpdate(Date.now());
            checkAlerts(sensorResult.data);
          } else {
            console.error("Invalid sensor data:", sensorResult.error);
          }
        }
      } catch (error) {
        console.error("Failed to parse WebSocket message:", error);
      }
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
      setConnectionStatus("disconnected");
    };

    socket.onclose = () => {
      setConnectionStatus("disconnected");
      console.log("WebSocket disconnected");

      reconnectTimeoutRef.current = setTimeout(() => {
        console.log("Attempting to reconnect...");
        connectWebSocket();
      }, 3000);
    };

    wsRef.current = socket;
  }, [checkAlerts]);

  const handleReconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    connectWebSocket();
  }, [connectWebSocket]);

  useEffect(() => {
    connectWebSocket();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connectWebSocket]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border bg-card">
        <div className="h-20 px-4 md:px-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-app-title">
              Sally Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">
              Real-time sensor data
            </p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <ConnectionStatus
        status={connectionStatus}
        lastUpdate={lastUpdate}
        onReconnect={handleReconnect}
      />

      <main className="flex-1 p-4 md:p-8 overflow-auto">
        <div className="max-w-7xl mx-auto">
          <Tabs defaultValue="live" className="w-full">
            <TabsList className="grid w-full max-w-2xl grid-cols-3 mb-6">
              <TabsTrigger value="live" data-testid="tab-live">
                Live View
              </TabsTrigger>
              <TabsTrigger value="history" data-testid="tab-history">
                History
              </TabsTrigger>
              <TabsTrigger value="alerts" data-testid="tab-alerts">
                Alerts
              </TabsTrigger>
            </TabsList>

            <TabsContent value="live" className="space-y-6">
              {sensorData ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <SpeedGauge speed={sensorData.speed} />
                  <DistanceCounter distance={sensorData.distance} />
                  <LocationMap
                    latitude={sensorData.latitude}
                    longitude={sensorData.longitude}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card className="p-6 md:p-8 flex flex-col items-center justify-center min-h-[320px] md:min-h-[400px]">
                    <div className="text-sm font-medium uppercase tracking-wide text-muted-foreground mb-4">
                      Speed
                    </div>
                    <Skeleton className="w-[280px] h-[280px] rounded-full" />
                    <div className="text-lg mt-4 text-muted-foreground">
                      {connectionStatus === "connecting"
                        ? "Waiting for data..."
                        : "No data available"}
                    </div>
                  </Card>

                  <Card className="p-6 md:p-8 flex flex-col items-center justify-center min-h-[320px] md:min-h-[400px]">
                    <div className="text-sm font-medium uppercase tracking-wide text-muted-foreground mb-8">
                      Distance
                    </div>
                    <Skeleton className="w-48 h-20 mb-2" />
                    <Skeleton className="w-24 h-6" />
                  </Card>
                </div>
              )}
            </TabsContent>

            <TabsContent value="history">
              <HistoricalChart />
            </TabsContent>

            <TabsContent value="alerts">
              <AlertsManager />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <footer className="border-t border-border bg-card py-4">
        <div className="px-4 md:px-8 text-center text-xs text-muted-foreground">
          <p>Connected to Raspberry Pi • Arduino Sensor Monitoring System</p>
        </div>
      </footer>
    </div>
  );
}
