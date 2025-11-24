# IoT Dashboard Design Guidelines

## Design Approach

**System-Based Approach**: Material Design principles adapted for technical/industrial monitoring interfaces. Drawing inspiration from professional monitoring systems like Grafana and industrial control panels. Focus on data clarity, real-time updates, and efficient information hierarchy.

## Typography System

**Font Families** (via Google Fonts CDN):

- Primary: 'Inter' - all UI text, labels, status indicators
- Data Display: 'Roboto Mono' - numerical readings, metrics, timestamps

**Type Scale**:

- Hero Metrics: text-6xl to text-7xl (font-bold, tabular-nums)
- Section Headers: text-xl (font-semibold)
- Labels: text-sm (font-medium, uppercase tracking-wide)
- Body/Status: text-base
- Small Data: text-xs (font-mono)

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, and 8 for consistency

- Component padding: p-6 to p-8
- Section gaps: gap-6
- Card spacing: space-y-4
- Icon margins: mr-2, ml-2

**Grid Structure**:

- Single-page dashboard layout (no scrolling needed)
- 2-column desktop grid for primary metrics (speed | distance)
- Full-width connection status bar at top
- Responsive: stacks to single column on mobile (md: breakpoint)

## Component Library

### Core Dashboard Elements

**Connection Status Bar**:

- Fixed top position, full-width
- Status indicator dot (animate-pulse when connecting)
- WebSocket connection state text
- Timestamp of last update
- Height: h-16, px-8

**Metric Cards** (Primary Data Display):

- Large card containers with subtle borders
- Gauge/circular progress visualization for speed
- Digital counter display for distance
- Label above metric (text-sm, uppercase)
- Metric value (text-7xl, font-bold, tabular-nums)
- Unit indicator below (text-lg, opacity-70)
- Min-height to prevent layout shift
- Rounded corners: rounded-xl

**Data Visualizations**:

- Circular gauge for speed (0-120 range marker)
- Animated needle/progress indicator
- Threshold markers on gauge
- Digital readout overlay on gauge center
- Distance as rolling counter with decimal precision

**Status Indicators**:

- Connection dot with pulse animation
- "Connected" / "Connecting..." / "Disconnected" states
- Last update timestamp (font-mono, text-xs)

### Navigation & Controls

**Header**:

- App title: "Arduino Monitor" (text-2xl, font-bold)
- Raspberry Pi IP/identifier display
- Manual reconnect button (if disconnected)
- Height: h-20

### Interactive Elements

**Buttons**:

- Reconnect button: px-6 py-3, rounded-lg, font-medium
- Standard hover/active states (no custom interactions needed)

**Loading States**:

- Skeleton loaders for metrics during initial connection
- Pulse animation for pending data

## Data Display Patterns

**Real-time Updates**:

- Smooth number transitions (no jarring jumps)
- Highlight flash on value change (brief pulse effect)
- Maintain readability during updates

**Metric Organization**:

- Speed (left/top): Primary focus, larger visual weight
- Distance (right/bottom): Secondary metric
- Both equal hierarchy in layout but speed gets gauge treatment

**Empty/Error States**:

- "Waiting for data..." placeholder
- Clear error messages for connection failures
- Retry actions prominently displayed

## Responsive Behavior

**Desktop (lg:)**:

- 2-column metric layout
- Wider gauge diameter
- Spacious padding (p-8)

**Tablet (md:)**:

- 2-column maintained or single column
- Adjusted gauge sizes
- Moderate padding (p-6)

**Mobile (base)**:

- Single column stack
- Smaller gauges (still readable)
- Compact padding (p-4)
- Full-width metrics

## Technical Aesthetic

- Industrial monitoring system feel
- High contrast for readability
- Monospaced fonts for data integrity
- Clean, uncluttered interface
- Technical precision over decoration
- No distracting animations except connection pulse and data update highlights

## Accessibility

- High contrast text/background ratios
- Clear labels for all metrics
- Status communicated through text, not just color
- Keyboard navigation for reconnect actions
- Screen reader friendly status updates

## Images

No images needed for this functional dashboard interface.
