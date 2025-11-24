import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { AlertConfig } from "@shared/schema";
import { Bell, Plus, Trash2, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function AlertsManager() {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [newAlert, setNewAlert] = useState({
    metric: "speed",
    threshold: "",
    condition: "above",
  });

  const { data: alerts = [] } = useQuery<AlertConfig[]>({
    queryKey: ["/api/alerts"],
  });

  const createMutation = useMutation({
    mutationFn: async (alert: { metric: string; threshold: number; condition: string; enabled: number }) => {
      return apiRequest("POST", "/api/alerts", alert);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
      setIsOpen(false);
      setNewAlert({ metric: "speed", threshold: "", condition: "above" });
      toast({
        title: "Alert created",
        description: "New alert threshold has been configured",
      });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: number }) => {
      return apiRequest("PATCH", `/api/alerts/${id}`, { enabled });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/alerts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
      toast({
        title: "Alert deleted",
        description: "Alert threshold has been removed",
      });
    },
  });

  const handleCreate = () => {
    const threshold = parseFloat(newAlert.threshold);
    if (isNaN(threshold) || threshold <= 0) {
      toast({
        title: "Invalid threshold",
        description: "Please enter a valid positive number",
        variant: "destructive",
      });
      return;
    }

    createMutation.mutate({
      metric: newAlert.metric,
      threshold,
      condition: newAlert.condition,
      enabled: 1,
    });
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold">Alert Thresholds</h2>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-alert">
              <Plus className="h-4 w-4 mr-2" />
              Add Alert
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Alert Threshold</DialogTitle>
              <DialogDescription>
                Set up a notification when sensor readings cross a threshold
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="metric">Metric</Label>
                <Select
                  value={newAlert.metric}
                  onValueChange={(value) => setNewAlert({ ...newAlert, metric: value })}
                >
                  <SelectTrigger id="metric" data-testid="select-metric">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="speed">Speed (km/h)</SelectItem>
                    <SelectItem value="distance">Distance (m)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="condition">Condition</Label>
                <Select
                  value={newAlert.condition}
                  onValueChange={(value) => setNewAlert({ ...newAlert, condition: value })}
                >
                  <SelectTrigger id="condition" data-testid="select-condition">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="above">Above</SelectItem>
                    <SelectItem value="below">Below</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="threshold">Threshold</Label>
                <Input
                  id="threshold"
                  type="number"
                  placeholder="Enter value"
                  value={newAlert.threshold}
                  onChange={(e) => setNewAlert({ ...newAlert, threshold: e.target.value })}
                  data-testid="input-threshold"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={createMutation.isPending} data-testid="button-create-alert">
                {createMutation.isPending ? "Creating..." : "Create Alert"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {alerts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <AlertTriangle className="h-12 w-12 mb-4 opacity-50" />
          <p>No alerts configured</p>
          <p className="text-sm">Create alerts to get notified when thresholds are exceeded</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="flex items-center justify-between p-4 rounded-lg border bg-card"
              data-testid={`alert-${alert.id}`}
            >
              <div className="flex items-center gap-4 flex-1">
                <Switch
                  checked={alert.enabled === 1}
                  onCheckedChange={(checked) =>
                    toggleMutation.mutate({ id: alert.id, enabled: checked ? 1 : 0 })
                  }
                  data-testid={`switch-alert-${alert.id}`}
                />
                
                <div className="flex-1">
                  <div className="font-medium">
                    {alert.metric === "speed" ? "Speed" : "Distance"}{" "}
                    {alert.condition === "above" ? "exceeds" : "falls below"}{" "}
                    {alert.threshold} {alert.metric === "speed" ? "km/h" : "m"}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {alert.enabled === 1 ? "Active" : "Disabled"}
                  </div>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => deleteMutation.mutate(alert.id)}
                disabled={deleteMutation.isPending}
                data-testid={`button-delete-alert-${alert.id}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
