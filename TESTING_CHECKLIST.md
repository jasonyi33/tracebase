# testing checklist for frontend fixes

## prerequisite setup

### 1. start backend server

```bash
cd backend
python -m uvicorn main:app --reload --port 8088
```

verify output shows:

- ✓ "Connected to Supabase"
- ✓ "Database connection available"
- ✓ "Initialized mock blockchain service"
- ✓ "Application startup complete"

### 2. start frontend server

```bash
cd frontend
npm run dev
```

verify output shows:

- ✓ "VITE v7.1.12 ready in XXXms"
- ✓ "Local: http://localhost:5174/"

## test scenarios

### scenario 1: first-time user (no auth state)

**steps**:

1. clear localStorage: open devtools → Application → Local Storage → delete all
2. navigate to http://localhost:5174/
3. observe behavior

**expected**:

- ✓ brief loading spinner appears (< 1 second)
- ✓ automatic redirect to http://localhost:5174/login
- ✓ login page renders without errors
- ✓ no infinite loading state

**console checks**:

- ✓ no error messages
- ✓ "API Client initialized with baseURL:" message visible

### scenario 2: login with demo credentials

**steps**:

1. on login page, enter:
   - email: `demo@tracebase.io`
   - password: `demo123`
2. click "Sign in" button
3. observe behavior

**expected**:

- ✓ button shows "Signing in..." spinner
- ✓ automatic redirect to http://localhost:5174/dashboard
- ✓ dashboard home page renders with statistics
- ✓ sidebar shows navigation items
- ✓ header shows user menu

**console checks**:

- ✓ no authentication errors
- ✓ zustand persist saves auth state to localStorage

### scenario 3: page refresh while authenticated

**steps**:

1. while on dashboard, refresh the page (cmd+r / ctrl+r)
2. observe behavior

**expected**:

- ✓ brief loading spinner during hydration
- ✓ user remains on dashboard (no redirect to login)
- ✓ auth state persists from localStorage
- ✓ dashboard renders immediately after hydration

**console checks**:

- ✓ no errors about missing auth token
- ✓ zustand rehydrates state from localStorage

### scenario 4: authenticated user visits root

**steps**:

1. while logged in, navigate to http://localhost:5174/
2. observe behavior

**expected**:

- ✓ brief loading spinner during hydration
- ✓ automatic redirect to http://localhost:5174/dashboard
- ✓ dashboard renders correctly

### scenario 5: logout flow

**steps**:

1. click on user avatar in top-right header
2. click "Sign out" from dropdown menu
3. observe behavior

**expected**:

- ✓ automatic redirect to http://localhost:5174/login
- ✓ localStorage auth state cleared
- ✓ user cannot access protected routes

### scenario 6: route navigation

**steps**:

1. from dashboard, click each sidebar link:
   - Dashboard → /dashboard
   - API Keys → /dashboard/api-keys
   - Policies → /dashboard/policies
   - Consents → /dashboard/consents
   - Analytics → /dashboard/analytics
2. observe each page loads

**expected**:

- ✓ each route renders without errors
- ✓ no infinite loading states
- ✓ active nav item highlighted in sidebar
- ✓ page transitions smooth

**console checks**:

- ✓ no routing errors
- ✓ no missing component errors

### scenario 7: direct url access while unauthenticated

**steps**:

1. log out (if logged in)
2. navigate directly to http://localhost:5174/dashboard/consents
3. observe behavior

**expected**:

- ✓ automatic redirect to http://localhost:5174/login
- ✓ "from" location stored for post-login redirect
- ✓ after login, redirects to originally requested page

### scenario 8: 404 handling

**steps**:

1. navigate to http://localhost:5174/nonexistent-route
2. observe behavior

**expected**:

- ✓ custom 404 page renders
- ✓ "Page not found" message displayed
- ✓ "Back to Dashboard" button visible
- ✓ no console errors

## browser compatibility

test in:

- ✓ chrome (latest)
- ✓ firefox (latest)
- ✓ safari (latest)

## mobile responsiveness

test at breakpoints:

- ✓ 320px (mobile)
- ✓ 768px (tablet)
- ✓ 1024px (desktop)

## known issues to watch for

1. **infinite loading**: if app gets stuck on loading spinner, check:

   - zustand `_hasHydrated` flag in devtools
   - console for errors in onRehydrateStorage callback
   - localStorage contains valid auth data

2. **redirect loops**: if bouncing between routes, check:

   - ProtectedRoute logic
   - RootRedirect component
   - auth state consistency

3. **404 on refresh**: if routes show 404 on refresh:
   - ensure vite dev server is running
   - check vite.config.ts has proper fallback
   - verify react-router using BrowserRouter not HashRouter

## debugging tips

### check zustand state

```javascript
// in browser console
localStorage.getItem("tracebase-auth");
```

### check hydration status

```javascript
// in browser console
window.__REACT_DEVTOOLS_GLOBAL_HOOK__.renderers.get(1).getCurrentFiber();
```

### monitor api calls

open devtools → Network tab → filter by "api"

- should see requests to /api/v1/analytics/dashboard
- should proxy to localhost:8088

## all tests passing checklist

- [ ] scenario 1: first-time user works
- [ ] scenario 2: login succeeds
- [ ] scenario 3: refresh persists auth
- [ ] scenario 4: root redirect works
- [ ] scenario 5: logout clears state
- [ ] scenario 6: all routes load
- [ ] scenario 7: protected routes redirect
- [ ] scenario 8: 404 page renders
- [ ] no console errors in any scenario
- [ ] no infinite loading states
- [ ] no redirect loops
- [ ] auth state persists correctly
