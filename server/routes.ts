import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { sensorDataSchema } from "@shared/schema";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // API Routes for historical data
  app.get("/api/sensor-readings", async (req, res) => {
    try {
      const { startTime, endTime, limit } = req.query;

      const start = startTime ? new Date(startTime as string) : undefined;
      const end = endTime ? new Date(endTime as string) : undefined;
      const maxLimit = limit ? parseInt(limit as string) : 1000;

      const readings = await storage.getSensorReadings(start, end, maxLimit);
      res.json(readings);
    } catch (error) {
      console.error('Failed to fetch sensor readings:', error);
      res.status(500).json({ error: 'Failed to fetch sensor readings' });
    }
  });

  app.get("/api/alerts", async (_req, res) => {
    try {
      const alerts = await storage.getAlertConfigs();
      res.json(alerts);
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
      res.status(500).json({ error: 'Failed to fetch alerts' });
    }
  });

  app.post("/api/alerts", async (req, res) => {
    try {
      const alert = await storage.createAlertConfig(req.body);
      res.json(alert);
    } catch (error) {
      console.error('Failed to create alert:', error);
      res.status(500).json({ error: 'Failed to create alert' });
    }
  });

  app.patch("/api/alerts/:id", async (req, res) => {
    try {
      const alert = await storage.updateAlertConfig(req.params.id, req.body);
      if (!alert) {
        return res.status(404).json({ error: 'Alert not found' });
      }
      res.json(alert);
    } catch (error) {
      console.error('Failed to update alert:', error);
      res.status(500).json({ error: 'Failed to update alert' });
    }
  });

  app.delete("/api/alerts/:id", async (req, res) => {
    try {
      await storage.deleteAlertConfig(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Failed to delete alert:', error);
      res.status(500).json({ error: 'Failed to delete alert' });
    }
  });

  // WebSocket server on /ws path to avoid conflicts with Vite HMR
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // Track connected clients
  const clients = new Set<WebSocket>();

  wss.on('connection', (ws: WebSocket) => {
    console.log('New WebSocket client connected');
    clients.add(ws);

    ws.on('message', async (rawMessage: Buffer) => {
      try {
        const message = JSON.parse(rawMessage.toString());

        // Validate incoming sensor data
        if (message.type === 'sensor_data') {
          const validatedData = sensorDataSchema.parse(message.data);

          // Log to database
          try {
            await storage.logSensorReading({
              speed: validatedData.speed,
              distance: validatedData.distance,
              latitude: validatedData.latitude,
              longitude: validatedData.longitude,
              timestamp: new Date(validatedData.timestamp),
            });
          } catch (dbError) {
            console.error('Failed to log sensor reading to database:', dbError);
          }

          // Broadcast to all connected web clients
          const broadcastMessage = JSON.stringify({
            type: 'sensor_data',
            data: validatedData
          });

          clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(broadcastMessage);
            }
          });

          console.log(`Sensor data: Speed=${validatedData.speed} km/h, Distance=${validatedData.distance}m`);
        }
      } catch (error) {
        console.error('Failed to process WebSocket message:', error);
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'error',
            message: 'Invalid message format'
          }));
        }
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      clients.delete(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });

    // Send initial connection confirmation
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'connection_status',
        data: { status: 'connected' }
      }));
    }
  });

  console.log('WebSocket server initialized on path /ws');

  return httpServer;
}
