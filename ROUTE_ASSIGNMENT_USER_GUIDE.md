# Route Assignment Feature - User Guide

## Quick Start Guide

### Where to Find the Route Assignment Feature

**Location:** Buses Management Page (`/buses`)

### Main Components

#### 1. Route Column in Buses Table

```
┌─────────────────────────────────────────────────────────────────┐
│ Plate No  │ Capacity │ Driver    │ Route     │ Occupancy  │ ... │
├─────────────────────────────────────────────────────────────────┤
│ ABC-1234  │ 50 seats │ John Doe  │ 🔵 R01   │ 25/50  ✅ │ ... │
│ XYZ-5678  │ 45 seats │ Jane Doe  │ No route │ 15/45  ✅ │ ... │
└─────────────────────────────────────────────────────────────────┘
```

**Route Badge Features:**

- Colored dot matching the route's color scheme
- Route code displayed (e.g., "R01", "E12")
- Dynamic background color with transparency
- Shows "No route" if unassigned
- Shows "Unknown route" if route data is missing

#### 2. Action Buttons

Three action buttons appear in the Actions column:

| Icon        | Action        | Purpose                       |
| ----------- | ------------- | ----------------------------- |
| 🗺️ (Purple) | Assign Route  | Opens route assignment modal  |
| 👤 (Blue)   | Assign Driver | Opens driver assignment modal |
| 🗑️ (Red)    | Delete        | Removes bus from system       |

### How to Use

#### **Assigning a Route to a Bus**

1. **Click the Map Pin Icon (🗺️)**
    - Look for the purple map pin icon in the Actions column
    - Hover to see "Assign route" tooltip

2. **Route Assignment Modal Opens**

    ```
    ┌─ Assign Route to ABC-1234 ──────────────────┐
    │                                              │
    │ Search Routes                                │
    │ [Search by route name or code...        ] ✓  │
    │                                              │
    │ Available Routes                             │
    │ ┌──────────────────────────────────────────┐ │
    │ │ ✖ -- Unassign Route --                 │ │
    │ ├──────────────────────────────────────────┤ │
    │ │ 🔵 R01                                   │ │
    │ │    Main Route                            │ │
    │ ├──────────────────────────────────────────┤ │
    │ │ 🟢 E12                                   │ │
    │ │    Express Route 12                      │ │
    │ ├──────────────────────────────────────────┤ │
    │ │ 🟡 C05                                   │ │
    │ │    City Center (Inactive)                │ │
    │ └──────────────────────────────────────────┘ │
    │                                              │
    │               [Cancel] [Assign Route]       │
    └──────────────────────────────────────────────┘
    ```

3. **Click on a Route to Select It**
    - Selected route highlights in blue
    - Visual feedback shows your selection
    - Only one route can be selected at a time

4. **Click "Assign Route" Button**
    - System assigns the selected route
    - Modal closes automatically
    - Table updates with the new route assignment
    - Toast notification appears (success/error message)

#### **Searching for Routes**

The search box filters routes in real-time:

- **Search by Name:** Type the route name (e.g., "Main Route")
- **Search by Code:** Type the route code (e.g., "R01")
- **Case Insensitive:** Searches work regardless of letter case
- **Instant Results:** List updates as you type
- **Clear Search:** Delete search text to see all routes

Examples:

```
Search: "main"     → Shows "Main Route"
Search: "R01"      → Shows "R01 Main Route"
Search: "express"  → Shows "Express Route 12"
```

#### **Unassigning a Route**

1. Click the Map Pin icon (🗺️) for the bus
2. Look for "-- Unassign Route --" at the top of route list
3. Click on it (it will highlight in blue)
4. Click "Assign Route" button
5. Route is removed from the bus

### Status Indicators

#### Route Badge Colors

Each route has a unique color:

- **Blue (🔵)** - Main Route (typically R01)
- **Green (🟢)** - Express Routes
- **Yellow (🟡)** - City Center routes
- **Purple (🟣)** - Night routes
- **Orange (🟠)** - Special routes
- _(Colors are customizable in route settings)_

#### Route Status

- **Active Routes:** Display normally
- **Inactive Routes:** Show "Inactive" badge in modal only
- **Unassigned:** Shows "No route" in table

### Tips & Tricks

✨ **Pro Tips:**

1. **Search First:** Use the search feature to quickly find routes
2. **Multiple Buses:** You can assign the same route to multiple buses
3. **Route Updates:** Assigning routes updates in real-time
4. **Bulk Operations:** Assign routes one bus at a time (or use driver assignments alongside)
5. **Verification:** Check the Route column after assignment to confirm

⚠️ **Important Notes:**

- A bus can only have ONE route assigned at a time
- Unassigning a route doesn't delete the route
- Routes must be created in the Routes page first
- Inactive routes can still be assigned but show a badge

### Troubleshooting

| Issue                     | Solution                                      |
| ------------------------- | --------------------------------------------- |
| No routes appear in modal | Create routes in Routes page first            |
| Search not working        | Check spelling, try partial matches           |
| Modal won't close         | Check for validation errors (red message box) |
| Route not saving          | Verify you have selected a route              |
| Wrong route assigned      | Reassign by clicking map pin again            |

### Keyboard Shortcuts

| Shortcut | Action                    |
| -------- | ------------------------- |
| `Esc`    | Close modal               |
| `Tab`    | Navigate between elements |
| `Enter`  | Select highlighted route  |

### Mobile & Responsive

- **Tablets:** Table may scroll horizontally, buttons still accessible
- **Mobile:** Table becomes fully scrollable, actions still work
- **Small Screens:** Modal takes up most of screen but remains usable

### Performance Notes

- Routes are loaded when page opens
- Search is instant (no server delay)
- Assignments update immediately
- No page refresh needed

---

**Need Help?**

- Hover over buttons for tooltips
- Error messages appear in red boxes
- Check browser console for technical details
