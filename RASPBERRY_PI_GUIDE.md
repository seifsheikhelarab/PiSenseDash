# Raspberry Pi Connection Guide

## Overview
This guide explains how to connect your Raspberry Pi (with Arduino sensors) to the IoT Dashboard using WebSockets.

## WebSocket Connection Details

**WebSocket URL:** `ws://[YOUR_REPLIT_URL]/ws` (or `wss://` for HTTPS)

**Message Format:**
```json
{
  "type": "sensor_data",
  "data": {
    "speed": 45.5,
    "distance": 1234.56,
    "timestamp": 1700000000000
  }
}
```

## Python Example for Raspberry Pi

### Installation
```bash
pip install websocket-client
```

### Sample Code
```python
import websocket
import json
import time

# Replace with your Replit app URL
DASHBOARD_URL = "ws://your-app.replit.dev/ws"

def on_open(ws):
    print("Connected to dashboard")

def on_error(ws, error):
    print(f"Error: {error}")

def on_close(ws, close_status_code, close_msg):
    print("Connection closed")

def send_sensor_data(ws, speed, distance):
    """Send sensor data to the dashboard"""
    message = {
        "type": "sensor_data",
        "data": {
            "speed": speed,
            "distance": distance,
            "timestamp": int(time.time() * 1000)
        }
    }
    ws.send(json.dumps(message))
    print(f"Sent: Speed={speed} km/h, Distance={distance}m")

# Create WebSocket connection
ws = websocket.WebSocketApp(
    DASHBOARD_URL,
    on_open=on_open,
    on_error=on_error,
    on_close=on_close
)

# Run in a separate thread
import threading
wst = threading.Thread(target=ws.run_forever)
wst.daemon = True
wst.start()

# Wait for connection
time.sleep(2)

# Example: Send sensor data in a loop
try:
    while True:
        # Read from your Arduino sensors here
        speed = read_speed_sensor()  # Replace with your sensor reading code
        distance = read_distance_sensor()  # Replace with your sensor reading code
        
        send_sensor_data(ws, speed, distance)
        time.sleep(0.1)  # Send updates every 100ms
        
except KeyboardInterrupt:
    print("Stopping...")
    ws.close()
```

## Arduino Integration

### Reading Speed Sensor
```python
import serial

# Connect to Arduino via serial
arduino = serial.Serial('/dev/ttyACM0', 9600)

def read_speed_sensor():
    """Read speed from Arduino"""
    if arduino.in_waiting > 0:
        line = arduino.readline().decode('utf-8').strip()
        # Parse your sensor data format
        # Example: "SPEED:45.5"
        if line.startswith("SPEED:"):
            return float(line.split(":")[1])
    return 0.0

def read_distance_sensor():
    """Read distance from Arduino"""
    # Similar to speed sensor
    # Parse your distance data
    return 0.0
```

## Data Format Specifications

### Speed
- **Type:** Number (float)
- **Unit:** km/h
- **Range:** 0 - 200
- **Example:** 45.5

### Distance
- **Type:** Number (float)
- **Unit:** meters
- **Range:** 0 - infinity
- **Example:** 1234.56

### Timestamp
- **Type:** Number (integer)
- **Unit:** milliseconds since Unix epoch
- **Example:** 1700000000000

## Testing Your Connection

1. Open the dashboard in your browser
2. Check the connection status indicator (should show "Connected")
3. Send test data from your Raspberry Pi
4. Verify the gauges update in real-time

## Troubleshooting

### Connection Issues
- Ensure your Raspberry Pi can reach the Replit URL
- Check firewall settings
- Verify the WebSocket URL is correct (ws:// or wss://)

### Data Not Updating
- Verify message format matches the schema
- Check browser console for validation errors
- Ensure timestamp is in milliseconds

### Auto-Reconnection
The dashboard automatically attempts to reconnect every 3 seconds if the connection is lost.

## Security Notes

For production deployments:
- Use WSS (WebSocket Secure) instead of WS
- Implement authentication tokens
- Validate data ranges on the server
- Consider rate limiting to prevent data flooding
