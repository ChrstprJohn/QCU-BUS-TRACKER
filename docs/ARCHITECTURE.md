# Bus Tracking System - Architecture

## Overview

This document describes the architecture of the Bus Tracking System, designed with clean code
principles and scalability in mind.

## System Components

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENTS                                      │
├─────────────────────────────────┬───────────────────────────────────┤
│   Passenger Frontend (React)    │   Driver Frontend (React)          │
│   - Leaflet Map                 │   - GPS Tracking                   │
│   - Real-time bus markers       │   - Occupancy controls             │
│   - WebSocket listener          │   - WebSocket emitter              │
└────────────────┬────────────────┴─────────────────┬─────────────────┘
                 │                                   │
                 │  HTTP REST + WebSocket            │
                 │                                   │
┌────────────────▼───────────────────────────────────▼─────────────────┐
│                      BACKEND (Node.js + Express)                     │
├──────────────────────────────────────────────────────────────────────┤
│  API Layer (REST)                                                    │
│  ├── /api/v1/auth     → Authentication (JWT)                         │
│  ├── /api/v1/buses    → Bus CRUD, occupancy                          │
│  └── /api/v1/routes   → Route management (Phase 5)                   │
├──────────────────────────────────────────────────────────────────────┤
│  WebSocket Layer (Socket.io)                                         │
│  ├── bus:location:update    → Real-time GPS                          │
│  ├── bus:occupancy:update   → Passenger count                        │
│  └── bus:tracking:*         → Start/stop events                      │
├──────────────────────────────────────────────────────────────────────┤
│  Service Layer                                                       │
│  ├── AuthService      → User registration, login, JWT                │
│  ├── BusService       → Bus state, location, occupancy               │
│  └── RouteService     → Route definitions (Phase 5)                  │
├──────────────────────────────────────────────────────────────────────┤
│  Data Layer                                                          │
│  ├── SQLite (dev) → PostgreSQL (prod)                                │
│  └── In-memory store for live locations (can swap to Redis)          │
└──────────────────────────────────────────────────────────────────────┘
```

## Directory Structure

```
bus-tracker/
├── backend/
│   ├── src/
│   │   ├── config/           # Database, env configuration
│   │   ├── middleware/       # Auth, error handling
│   │   ├── modules/          # Feature modules (auth, bus, tracking)
│   │   │   ├── auth/         # Authentication
│   │   │   ├── bus/          # Bus management
│   │   │   └── tracking/     # WebSocket handlers
│   │   ├── types/            # TypeScript interfaces
│   │   ├── app.ts            # Express app setup
│   │   └── server.ts         # Entry point
│   └── package.json
├── frontend-driver/          # Driver/Conductor app
│   └── src/
│       ├── contexts/         # React contexts (Auth)
│       ├── pages/            # Login, Dashboard
│       ├── services/         # API, WebSocket clients
│       └── styles/           # CSS
├── frontend-passenger/       # Passenger app
│   └── src/
│       ├── services/         # API, WebSocket clients
│       └── styles/           # CSS
└── docs/                     # Architecture documentation
```

## Clean Code Principles Applied

### 1. Single Responsibility Principle

- Each module handles one concern (auth, bus, tracking)
- Services contain business logic
- Routes handle HTTP concerns only

### 2. Open/Closed Principle

- New features = new modules
- Core system doesn't change when adding features
- Plugin-style WebSocket event handlers

### 3. Dependency Inversion

- Services depend on interfaces, not implementations
- Database can be swapped (SQLite → PostgreSQL → Redis)
- WebSocket library can be changed

### 4. API Versioning

- All endpoints prefixed with `/api/v1/`
- Future versions use `/api/v2/` without breaking clients

## Data Flow

### Location Tracking Flow

```
Driver App                    Backend                     Passenger App
    │                            │                              │
    │ 1. Login (JWT)             │                              │
    ├───────────────────────────►│                              │
    │                            │                              │
    │ 2. Start Tracking          │                              │
    ├───────────────────────────►│                              │
    │                            │ 3. Broadcast 'tracking:started'
    │                            ├─────────────────────────────►│
    │                            │                              │
    │ 4. Send GPS (every 5s)     │                              │
    ├───────────────────────────►│                              │
    │                            │ 5. Store + Broadcast location│
    │                            ├─────────────────────────────►│
    │                            │                              │
    │                            │                     6. Update marker
```

### Occupancy Update Flow

```
Conductor                     Backend                     Passenger App
    │                            │                              │
    │ 1. Update occupancy        │                              │
    ├───────────────────────────►│                              │
    │                            │ 2. Calculate isFull flag     │
    │                            │                              │
    │                            │ 3. Broadcast occupancy       │
    │                            ├─────────────────────────────►│
    │                            │                              │
    │                            │                     4. Update marker color
```

## Scalability Path

### Phase 1: Single Server

- SQLite database
- In-memory location store
- Single Node.js process

### Phase 2: Vertical Scaling

- Switch to PostgreSQL
- Increase server resources
- Add Redis for session store

### Phase 3: Horizontal Scaling

- Multiple Node.js instances
- Redis for WebSocket pub/sub
- Load balancer (nginx)
- Separate DB server

### Phase 4: Microservices (if needed)

- Auth Service
- Location Service
- Notification Service
- API Gateway

## Adding New Features

### To add a new module:

1. Create folder: `backend/src/modules/[feature]/`
2. Add files:
    - `[feature].service.ts` - Business logic
    - `[feature].routes.ts` - HTTP endpoints
    - `index.ts` - Exports
3. Register routes in `app.ts`
4. Add WebSocket events in `tracking/` if real-time needed

### Example: Adding Routes feature

```
backend/src/modules/route/
├── route.service.ts    # CRUD for routes
├── route.routes.ts     # /api/v1/routes
└── index.ts
```

## Security Considerations

1. **JWT Authentication** - Tokens expire after 7 days
2. **Password Hashing** - bcrypt with salt rounds
3. **CORS** - Restricted to known origins
4. **Input Validation** - All inputs validated before processing
5. **Rate Limiting** - Add in production (Phase 2)

## Environment Variables

| Variable       | Description      | Default               |
| -------------- | ---------------- | --------------------- |
| PORT           | Server port      | 3000                  |
| JWT_SECRET     | JWT signing key  | (required)            |
| JWT_EXPIRES_IN | Token expiry     | 7d                    |
| DATABASE_PATH  | SQLite file path | ./data/bus-tracker.db |
| CORS_ORIGIN    | Allowed origins  | localhost:5173,5174   |

## WebSocket Events Reference

### Client → Server

| Event                  | Payload                       | Auth Required |
| ---------------------- | ----------------------------- | ------------- |
| `bus:tracking:start`   | `{ busId }`                   | Yes           |
| `bus:tracking:stop`    | `{ busId }`                   | Yes           |
| `bus:location:update`  | `{ busId, lat, lng }`         | Yes           |
| `bus:occupancy:update` | `{ busId, currentOccupancy }` | Yes           |
| `bus:subscribe`        | `{ busId }`                   | No            |
| `bus:unsubscribe`      | `{ busId }`                   | No            |

### Server → Client

| Event                  | Payload                                            |
| ---------------------- | -------------------------------------------------- |
| `bus:locations:init`   | `[{ busId, lat, lng, timestamp }]`                 |
| `bus:location:update`  | `{ busId, lat, lng, timestamp }`                   |
| `bus:occupancy:update` | `{ busId, currentOccupancy, maxCapacity, isFull }` |
| `bus:tracking:started` | `{ busId }`                                        |
| `bus:tracking:stopped` | `{ busId }`                                        |
