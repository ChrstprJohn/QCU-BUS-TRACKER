# Route Assignment Feature - Architecture & Flow Diagrams

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Admin Dashboard (React)                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌────────────────────────────────────────────────────────┐     │
│  │               BusesPage Component                      │     │
│  ├────────────────────────────────────────────────────────┤     │
│  │                                                        │     │
│  │  ┌──────────────────┐      ┌──────────────────┐      │     │
│  │  │  Buses Table     │      │ Route Assignment │      │     │
│  │  │  with Route      │◄─────┤     Modal        │      │     │
│  │  │  Column          │      │                  │      │     │
│  │  └──────────────────┘      └──────────────────┘      │     │
│  │         │                          ▲                 │     │
│  │         │                          │                 │     │
│  │         └──────────┬───────────────┘                 │     │
│  │                    │                                 │     │
│  │         ┌──────────▼──────────┐                     │     │
│  │         │  State Management   │                     │     │
│  │         │  - buses[]          │                     │     │
│  │         │  - routes[]         │                     │     │
│  │         │  - selectedBus      │                     │     │
│  │         │  - selectedRoute    │                     │     │
│  │         └──────────┬──────────┘                     │     │
│  │                    │                                 │     │
│  └────────────────────┼─────────────────────────────────┘     │
│                       │                                         │
│  ┌────────────────────▼─────────────────────────────────┐     │
│  │         Supabase Service Layer                       │     │
│  ├────────────────────────────────────────────────────────┤     │
│  │  - getRoutes()                                       │     │
│  │  - getDrivers()                                      │     │
│  │  - getBuses()                                        │     │
│  │  - assignBusToRoute()                                │     │
│  │  - unassignBusFromRoute()                            │     │
│  │  - assignDriverToBus()                               │     │
│  └────────────────────┬─────────────────────────────────┘     │
│                       │                                         │
└───────────────────────┼─────────────────────────────────────────┘
                        │
                        ▼
        ┌──────────────────────────────┐
        │    Supabase Database         │
        ├──────────────────────────────┤
        │ - buses table                │
        │ - routes table               │
        │ - drivers table              │
        │ - Real-time subscriptions    │
        └──────────────────────────────┘
```

## Component State Flow

```
┌──────────────────────┐
│  useEffect Hook      │
│  (On Component Load) │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────────────┐
│   loadData() Called          │
│  - getBuses()                │
│  - getDrivers()              │
│  - getRoutes()               │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│  State Updated:              │
│  - buses state               │
│  - drivers state             │
│  - routes state              │
└──────┬───────────────────────┘
       │
       ▼
┌──────────────────────────────┐
│  Component Re-renders        │
│  - Table with routes         │
│  - Action buttons available  │
└──────────────────────────────┘
```

## User Interaction Flow

```
START
  │
  ▼
┌──────────────────────────┐
│  User Views Buses Page   │
│  - Table displays routes │
│  - 3 action buttons      │
└──────┬───────────────────┘
       │
       ▼
   ┌───────────────────────┐
   │  Click MapPin Button? │
   │  (🗺️ Assign Route)   │
   └───┬──────────────┬────┘
       │ YES          │ NO
       ▼              └─────────┐
┌──────────────────────┐        │
│ openRouteModal()     │        │
│ - Modal opens        │        │
│ - Routes list loads  │        │
│ - Search focused     │        │
└──────┬───────────────┘        │
       │                        │
       ▼                        │
┌──────────────────────┐        │
│ User can:            │        │
│ 1. Type in search    │        │
│ 2. Click route       │        │
│ 3. See selection     │        │
└──────┬───────────────┘        │
       │                        │
       ▼                        │
   ┌───────────────┐            │
   │ Ready to      │            │
   │ Submit?       │            │
   └───┬───────┬───┘            │
       │YES    │NO              │
       │       └────────────────┤
       ▼                        │
┌──────────────────────┐        │
│handleAssignRoute()   │        │
│ - Sends to DB        │        │
│ - Shows "Saving..."  │        │
│ - Disables button    │        │
└──────┬───────────────┘        │
       │                        │
       ▼                        │
┌──────────────────────┐        │
│ Success Response     │        │
│ - Modal closes       │        │
│ - loadData() called  │        │
└──────┬───────────────┘        │
       │                        │
       ▼                        │
┌──────────────────────┐        │
│ Component Updates    │        │
│ - Table refreshes    │        │
│ - Route shows in     │        │
│   Route column       │        │
└──────┬───────────────┘        │
       │                        │
       └────────────┬───────────┘
                    │
                    ▼
                  END
```

## Modal Interaction States

```
┌─────────────────────────────────────────────────────────────────┐
│                   ROUTE ASSIGNMENT MODAL                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  STATE 1: INITIAL LOAD                                         │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ ✓ Title: "Assign Route to BUS-1234"                  │    │
│  │ ✓ Search box: Empty, focused                         │    │
│  │ ✓ Route list: All routes showing                     │    │
│  │ ✓ Button: "Assign Route" (enabled)                   │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  STATE 2: USER TYPING SEARCH                                   │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ ✓ Search box: "main" (user typing)                    │    │
│  │ ✓ Route list: Filtered to matching routes            │    │
│  │   - Shows "Main Route", "Main Express", etc.         │    │
│  │ ✓ Button: Still "Assign Route" (enabled)             │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  STATE 3: USER SELECTED ROUTE                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ ✓ Selected route: Highlighted in blue                │    │
│  │   - Shows blue background                            │    │
│  │   - Shows blue border ring                           │    │
│  │ ✓ Other routes: Normal gray state                    │    │
│  │ ✓ Button: "Assign Route" (enabled, ready)            │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  STATE 4: USER SUBMITTING                                      │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ ✓ Button: "Saving..." with spinner                   │    │
│  │ ✓ Button: Disabled (grayed out)                      │    │
│  │ ✓ Search box: Disabled                               │    │
│  │ ✓ Route list: Disabled                               │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  STATE 5: SUCCESS                                              │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ ✓ Modal closes automatically                          │    │
│  │ ✓ Parent component updates                            │    │
│  │ ✓ Table shows new route assignment                    │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  STATE 6: ERROR                                                │
│  ┌────────────────────────────────────────────────────────┐    │
│  │ ✓ Error message in red box:                           │    │
│  │   "Failed to assign route"                            │    │
│  │ ✓ Button re-enabled for retry                         │    │
│  │ ✓ Modal stays open                                    │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Data Transformation Pipeline

```
┌─────────────────────┐
│ Raw DB Data         │
│ (DbRoute[])         │
└────────┬────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Map Function                 │
│ mapDbRouteToRoute()          │
│                              │
│ DbRoute {                    │
│   id: "123"                  │
│   name: "Main Route"         │
│   code: "R01"                │
│   color: "#FF5733"           │
│   is_active: true            │
│ }                            │
│        │                      │
│        ▼                      │
│ Route {                      │
│   id: "123"                  │
│   name: "Main Route"         │
│   code: "R01"                │
│   color: "#FF5733"           │
│   isActive: true             │
│ }                            │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Store in State               │
│ routes: Route[]              │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Filter in Search             │
│ filteredRoutes = routes      │
│   .filter(r =>               │
│     r.name.includes(search)  │
│     || r.code.includes(search)
│   )                          │
└────────┬─────────────────────┘
         │
         ▼
┌──────────────────────────────┐
│ Render in Modal              │
│ - Show filtered routes       │
│ - Apply styling              │
│ - Color coding               │
│ - Selection state            │
└──────────────────────────────┘
```

## Database Transaction Flow

```
┌─────────────────────────────────┐
│ User Clicks "Assign Route"      │
└────────────┬────────────────────┘
             │
             ▼
┌──────────────────────────────────┐
│ handleAssignRoute() Triggered    │
│ - Validate inputs                │
│ - Set error state                │
│ - Set isSubmitting = true        │
└────────────┬─────────────────────┘
             │
             ▼
┌──────────────────────────────────┐
│ Call Supabase Function           │
│ - If selectedRouteId exists:     │
│   assignBusToRoute(routeId,busId)│
│ - Else:                          │
│   unassignBusFromRoute(busId)    │
└────────────┬─────────────────────┘
             │
             ▼
         ┌───────────────┐
         │ Database      │
         │ Transaction   │
         └───────────────┘
             │
         ┌───┴────────┬─────────┐
         │ SUCCESS    │ ERROR   │
         ▼            ▼         │
    ┌────────┐  ┌─────────┐    │
    │ UPDATE │  │ ROLLBACK│    │
    │ buses  │  │         │    │
    │ TABLE  │  └─────────┘    │
    │ SET    │                 │
    │route_id│                 │
    └────────┘                 │
         │                     │
         ▼                     ▼
   ┌──────────┐         ┌────────────┐
   │ Return   │         │ Return     │
   │ Success  │         │ Error Msg  │
   └────┬─────┘         └────┬───────┘
        │                    │
        └────────┬───────────┘
                 │
                 ▼
      ┌────────────────────┐
      │ Catch Block        │
      │ - Set error state  │
      │ - Show to user     │
      └─────────┬──────────┘
                │
                ▼
      ┌────────────────────┐
      │ Finally Block      │
      │ - Set isSubmitting │
      │   = false          │
      │ - Re-enable button │
      └─────────┬──────────┘
                │
        ┌───────┴──────┬─────────┐
        │ SUCCESS      │ ERROR   │
        ▼              ▼         │
   ┌────────────┐  ┌──────────┐ │
   │ Close      │  │ Keep     │ │
   │ Modal      │  │ Open +   │ │
   │ Reload     │  │ Show Err │ │
   │ Data       │  │ Message  │ │
   └─────┬──────┘  └────┬─────┘ │
         │              │       │
         └──────────┬───┴───────┘
                    │
                    ▼
          ┌──────────────────────┐
          │ User Sees Result     │
          │ - Table updated or   │
          │ - Error shown        │
          └──────────────────────┘
```

## Component Tree

```
┌─ App Component
   │
   └─ BusesPage Component
      ├─ Hooks:
      │  ├─ useState (buses, drivers, routes, modals, etc.)
      │  └─ useEffect (loadData on mount)
      │
      ├─ Render:
      │  ├─ Page Header
      │  │  ├─ Title "Buses"
      │  │  └─ "Add Bus" button
      │  │
      │  ├─ Search Bar
      │  │  └─ Filters buses by plate/driver
      │  │
      │  ├─ Buses Table Card
      │  │  ├─ Table Headers
      │  │  │  ├─ Plate No
      │  │  │  ├─ Capacity
      │  │  │  ├─ Driver
      │  │  │  ├─ Route          ◄─── NEW
      │  │  │  ├─ Occupancy
      │  │  │  ├─ Status
      │  │  │  └─ Actions
      │  │  │
      │  │  └─ Table Body
      │  │     └─ for each bus:
      │  │        ├─ Route column  ◄─── NEW
      │  │        └─ Actions column
      │  │           ├─ MapPin btn ◄─── NEW
      │  │           ├─ UserPlus btn
      │  │           └─ Trash2 btn
      │  │
      │  ├─ Create Bus Modal
      │  │
      │  ├─ Assign Driver Modal
      │  │
      │  └─ Assign Route Modal   ◄─── NEW
      │     ├─ Search input
      │     ├─ Route list
      │     │  ├─ Unassign option
      │     │  └─ Route items (filtered)
      │     ├─ Error display
      │     └─ Action buttons
      │
      └─ Functions:
         ├─ loadData()
         ├─ openCreateModal()
         ├─ openAssignModal()
         ├─ openRouteModal()      ◄─── NEW
         ├─ handleCreate()
         ├─ handleAssign()
         ├─ handleAssignRoute()   ◄─── NEW
         ├─ handleDelete()
         └─ Filters & computed values
```

## Search Algorithm

```
User Input: "main"
     │
     ▼
filteredRoutes = routes.filter((r) =>
    r.name.toLowerCase()
        .includes(routeSearchTerm.toLowerCase())
    ||
    r.code.toLowerCase()
        .includes(routeSearchTerm.toLowerCase())
)

Example Data:
──────────────────────────────────
Route        Code    Name
──────────────────────────────────
R01          R01     Main Route         ✓ Matches
R02          R02     Express Route      ✓ Matches "Express"
C05          C05     Center Main        ✓ Matches "Main"
N12          N12     Night Service      ✗ No match
──────────────────────────────────

Result: [R01, R02, C05]
```

## Color Styling Pipeline

```
Database Route:
color: "#FF5733"
    │
    ▼
Render Badge:
<div style={{
    backgroundColor: `${route.color}20`,  // #FF573320 (20% opacity)
    color: route.color,                    // #FF5733
    borderColor: route.color               // #FF5733
}}>

Visual Output:
┌──────────────────────────────┐
│ 🔴 R01                       │  ◄─── Red with light red background
└──────────────────────────────┘
```

---

**Diagrams Updated:** January 30, 2026 **Status:** Ready for Reference
