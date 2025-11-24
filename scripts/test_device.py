import websocket
import json
import time
import random
import threading
import sys

# Default to localhost if no URL provided
# Note: Ensure your server is running (usually on port 5000)
DASHBOARD_URL = "ws://127.0.0.1:5000/ws"

def on_open(ws):
    print("Connected to dashboard")

def on_error(ws, error):
    print(f"Error: {error}")

def on_close(ws, close_status_code, close_msg):
    print("Connection closed")

def send_sensor_data(ws):
    """Send simulated sensor data to the dashboard"""
    distance = 0.0
    # Starting coordinates (approx. New York City)
    lat = 40.7128
    lon = -74.0060
    
    try:
        while True:
            # Simulate speed between 0 and 100 km/h with some random fluctuation
            speed = random.uniform(0, 100)
            
            # Update distance based on speed (assuming 100ms interval)
            # speed (km/h) * 1000 (m/km) / 3600 (s/h) * 0.1 (s)
            distance += speed * (1000 / 3600) * 0.1
            
            # Simulate movement (very rough approximation)
            # 0.0001 degrees is roughly 11 meters
            lat += random.uniform(-0.0001, 0.0001)
            lon += random.uniform(-0.0001, 0.0001)
            
            message = {
                "type": "sensor_data",
                "data": {
                    "speed": round(speed, 2),
                    "distance": round(distance, 2),
                    "latitude": lat,
                    "longitude": lon,
                    "timestamp": int(time.time() * 1000)
                }
            }
            
            if ws.sock and ws.sock.connected:
                ws.send(json.dumps(message))
                print(f"Sent: Speed={speed:.2f} km/h, Distance={distance:.2f}m")
            else:
                print("Connection lost, stopping...")
                break
                
            time.sleep(0.1)
            
    except KeyboardInterrupt:
        print("\nStopping simulation...")
        ws.close()
    except Exception as e:
        print(f"Error sending data: {e}")
        ws.close()

if __name__ == "__main__":
    if len(sys.argv) > 1:
        DASHBOARD_URL = sys.argv[1]
    
    print(f"Connecting to {DASHBOARD_URL}...")
    print("Make sure you have installed websocket-client: pip install websocket-client")
    print("Press Ctrl+C to stop")
    
    # Create WebSocket connection
    ws = websocket.WebSocketApp(
        DASHBOARD_URL,
        on_open=on_open,
        on_error=on_error,
        on_close=on_close
    )
    
    # Run the WebSocket connection loop in a separate thread
    wst = threading.Thread(target=ws.run_forever)
    wst.daemon = True
    wst.start()
    
    # Wait for connection
    time.sleep(2)
    
    if ws.sock and ws.sock.connected:
        send_sensor_data(ws)
    else:
        print("Could not connect to server. Make sure it is running on the specified URL.")
