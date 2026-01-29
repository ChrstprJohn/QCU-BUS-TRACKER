# 🚌 Bus Tracker - Supabase Setup Guide

## Architecture Overview

With Supabase, the architecture changes from:

```
OLD: Frontend → Backend (Node.js) → JSON File
NEW: Frontend → Supabase (Database + Auth + Realtime)
```

**Why frontend talks directly to Supabase:**

- Supabase IS your backend (database + auth + realtime + storage)
- Row Level Security (RLS) policies enforce security at database level
- No need to maintain a separate Node.js server for basic CRUD
- Real-time updates work out of the box

**When you still need the backend:**

- Complex business logic (e.g., route optimization)
- External API integrations
- Scheduled tasks / cron jobs
- Use Supabase Edge Functions for these

---

## Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Choose your organization
4. Enter project details:
    - **Name**: `bus-tracker`
    - **Database Password**: (save this somewhere safe!)
    - **Region**: Choose closest to your users
5. Click "Create new project" and wait for setup

## Step 2: Get Your API Keys

1. Go to **Project Settings** → **API**
2. Copy these values:
    - **Project URL**: `https://xxxxx.supabase.co`
    - **anon (public)**: `eyJhbGc...` (safe for frontend)
    - **service_role**: `eyJhbGc...` (secret! for migrations only)

## Step 3: Run Database Schema

1. Go to **SQL Editor** in Supabase dashboard
2. Click "New Query"
3. Copy and paste the entire contents of `supabase/schema.sql`
4. Click "Run" (or press Ctrl+Enter)
5. Verify: Check that tables were created in **Table Editor**

## Step 4: Run RLS Policies

1. In **SQL Editor**, create another "New Query"
2. Copy and paste the entire contents of `supabase/policies.sql`
3. Click "Run"
4. This sets up Row Level Security policies for anonymous access

## Step 5: Enable Realtime

1. Go to **Database** → **Replication**
2. Under "Realtime", click on `buses` table
3. Toggle ON for the `buses` table
4. This enables real-time subscriptions for bus location updates

## Step 6: Migrate Existing Data (Optional)

If you have data in the local `bus-tracker.json`, run the migration script:

```bash
cd backend
# Set your service role key
set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
npx ts-node scripts/migrate-to-supabase.ts
```

Or manually add a test admin:

```sql
INSERT INTO admins (name, email, password_hash, role, is_active)
VALUES ('System Admin', 'admin@bustracker.com', 'admin123', 'super_admin', true)
ON CONFLICT (email) DO UPDATE SET password_hash = 'admin123';
```

## Step 7: Configure Environment Variables

### Frontend (Passenger, Admin, Driver)

Create `.env` file in each frontend folder:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### Backend

Create `.env` file in `backend/` folder:

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
SUPABASE_ANON_KEY=your-anon-key-here
JWT_SECRET=your-jwt-secret-here
```

## Step 8: Test Login

1. Start the admin frontend: `cd frontend-admin && npm run dev`
2. Open browser to `http://localhost:5173`
3. Login with:
    - Email: `admin@bustracker.com`
    - Password: `admin123`

## Step 9: Switch to Supabase (Frontend)

In your components/pages, switch from the old hook to the new one:

```typescript
// Before (Socket.io based)
import { useBusTracking } from '../hooks';

// After (Supabase based)
import { useSupabaseTracking } from '../hooks';

// Usage is the same!
const { buses, routes, activeBuses, isConnected } = useSupabaseTracking();
```

## Step 10: Test the Connection

1. Start your frontend: `npm run dev`
2. Open browser console
3. You should see: `✅ Supabase Realtime connected`
4. Check that routes and buses load from Supabase

## Step 8: Deploy

### Frontend (Vercel, Netlify, etc.)

1. Push to GitHub
2. Connect to Vercel/Netlify
3. Add environment variables in dashboard
4. Deploy!

### Backend (Railway, Render, Fly.io, etc.)

1. Push to GitHub
2. Connect to hosting service
3. Add environment variables
4. Deploy!

---

## Supabase Features You Get

| Feature                | Description                                |
| ---------------------- | ------------------------------------------ |
| **Real-time**          | Instant bus location updates via WebSocket |
| **PostgreSQL**         | Full SQL database with JSON support        |
| **Row Level Security** | Fine-grained access control                |
| **Auto-scaling**       | Handles traffic spikes automatically       |
| **Dashboard**          | Visual database editor and analytics       |
| **Auth**               | Built-in authentication (optional)         |

## Troubleshooting

### "Missing Supabase environment variables"

→ Check that your `.env` file exists and has correct values

### "relation 'buses' does not exist"

→ Run the `schema.sql` in SQL Editor

### Real-time not working

→ Check that Realtime is enabled for `buses` table in Replication settings

### CORS errors

→ Go to **Authentication** → **URL Configuration** → Add your frontend URL

---

## File Structure After Setup

```
BUS/
├── supabase/
│   └── schema.sql          # Database schema
├── backend/
│   ├── .env                 # Backend env vars
│   └── src/
│       ├── config/
│       │   └── supabase.ts  # Supabase client
│       └── services/
│           └── supabase.service.ts
├── frontend-passenger/
│   ├── .env                 # Frontend env vars
│   └── src/
│       ├── lib/
│       │   ├── supabase.ts
│       │   └── database.types.ts
│       └── hooks/
│           └── useSupabaseTracking.ts
├── frontend-admin/
│   └── src/lib/             # Same as passenger
└── frontend-driver/
    └── src/lib/             # Same as passenger
```

---

## Next Steps

1. ✅ Run schema.sql in Supabase
2. ✅ Add env variables
3. ✅ Test locally
4. 🔄 Switch to useSupabaseTracking hook
5. 🚀 Deploy to production!
