# Arduino Monitor - Real-time IoT Dashboard

## Project Overview
A professional real-time monitoring dashboard that connects to a Raspberry Pi via WebSockets to display Arduino sensor readings. Built with React, TypeScript, and WebSockets for seamless real-time data visualization.

## Features
- **Real-time WebSocket Communication**: Bidirectional WebSocket connection on `/ws` path
- **Speed Gauge**: Beautiful circular gauge visualization (0-120 km/h)
- **Distance Counter**: Digital readout with decimal precision and km conversion
- **Connection Status**: Live indicator showing connected/connecting/disconnected states
- **Auto-Reconnection**: Automatically attempts to reconnect every 3 seconds if connection is lost
- **Dark/Light Theme**: Toggle between themes with persistent storage
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Loading States**: Skeleton loaders while waiting for sensor data
- **Error Handling**: Robust validation using Zod schemas with safeParse

## Tech Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS, Wouter (routing)
- **Backend**: Express.js, WebSocket (ws package)
- **Validation**: Zod schemas for type-safe data validation
- **UI Components**: Shadcn/ui component library
- **Real-time**: WebSocket protocol for bidirectional communication

## Architecture

### Data Flow
1. Raspberry Pi reads Arduino sensors (speed, distance)
2. Pi sends JSON messages to WebSocket server at `/ws`
3. Server validates data using Zod schemas
4. Server broadcasts validated data to all connected web clients
5. Dashboard updates gauges in real-time

### Schema (shared/schema.ts)
```typescript
{
  speed: number (0-200 km/h),
  distance: number (meters),
  timestamp: number (Unix milliseconds)
}
```

### WebSocket Message Format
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

## File Structure
- `client/src/pages/dashboard.tsx` - Main dashboard page with WebSocket connection
- `client/src/components/speed-gauge.tsx` - Circular speed visualization
- `client/src/components/distance-counter.tsx` - Distance display
- `client/src/components/connection-status.tsx` - Connection indicator
- `client/src/components/theme-provider.tsx` - Theme management
- `server/routes.ts` - WebSocket server implementation
- `shared/schema.ts` - TypeScript types and Zod validation schemas

## Running the Application
```bash
npm run dev
```
The app runs on port 5000 with WebSocket server on `/ws` path.

## Connecting Raspberry Pi
See `RASPBERRY_PI_GUIDE.md` for detailed instructions on:
- Python WebSocket client example
- Arduino serial integration
- Data format specifications
- Testing and troubleshooting

## Design System
- **Primary Font**: Inter (UI elements)
- **Data Font**: Roboto Mono (numerical displays)
- **Color Scheme**: Industrial monitoring theme with dark mode by default
- **Spacing**: Consistent 4/6/8 unit scale
- **Components**: Professional shadcn/ui components following design guidelines

## Security & Validation
- All incoming WebSocket messages validated with Zod schemas
- Robust error handling with safeParse
- Client-side and server-side validation
- Auto-reconnection with timeout management

## Browser Compatibility
- Modern browsers with WebSocket support
- Responsive design for all screen sizes
- Dark/light theme with system preference detection

## Development Notes
- Uses Vite for fast HMR (Hot Module Replacement)
- TypeScript for type safety across frontend and backend
- Shared schemas ensure consistency between client and server
- Browser-safe timeout types (ReturnType<typeof setTimeout>)
