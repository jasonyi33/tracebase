# routing fix summary

## problem

the application was crashing with both login and dashboard attempting to load simultaneously, causing the localhost to become unresponsive.

## root causes identified

1. **navigation race condition**: multiple components were trying to navigate at the same time

   - rootredirect component was checking auth and redirecting
   - login page had auto-redirect logic for authenticated users
   - protectedroute was checking auth and redirecting
   - dashboard component was calling checkauth() on mount

2. **hydration timing issues**: routing decisions were being made before zustand finished rehydrating auth state from localstorage

3. **redundant auth checks**: multiple components were checking authentication independently, causing conflicting navigation attempts

## fixes applied

### 1. simplified routing architecture

- removed rootredirect component entirely
- changed root route to simple `Navigate to="/login"` redirect
- removed auto-redirect logic from login page
- login page now only redirects after explicit user login action

### 2. app-level hydration guard

- added hydration check in app.tsx before rendering any routes
- entire app shows loading screen while zustand rehydrates from localstorage
- ensures all routing decisions are made with correct auth state

### 3. cleaned up protectedroute

- removed redundant hydration check (now handled at app level)
- simplified to only check `isAuthenticated` and redirect if needed
- no more nested loading states or race conditions

### 4. removed unnecessary api calls

- removed `checkauth()` call from dashboard component
- auth state is already available from persisted localstorage
- protectedroute already validates authentication

## new routing flow

1. **initial load**:

   - app checks if zustand has hydrated
   - shows loading screen if not hydrated
   - once hydrated, renders router

2. **unauthenticated user visits /**:

   - navigates to /login
   - sees login form
   - can login with credentials or demo mode
   - after login, navigates to /dashboard

3. **authenticated user visits /**:

   - navigates to /login
   - sees login form (but already has valid session)
   - can click dashboard or just navigate to /dashboard manually

4. **authenticated user visits /dashboard**:

   - protectedroute checks auth → allows access
   - dashboard renders without additional auth checks

5. **unauthenticated user visits /dashboard**:
   - protectedroute checks auth → redirects to /login
   - preserves intended destination in location state

## commits made

1. `remove redundant auto-redirect from login page to prevent navigation race condition`
2. `simplify routing by removing rootredirect component and auto-redirect logic`
3. `remove unnecessary checkauth call from dashboard component`
4. `add app-level hydration check to prevent routing before auth state loads`

## testing checklist

- [ ] fresh load: visit http://localhost:5174/ → should show brief loading screen then redirect to login
- [ ] login flow: login with demo@tracebase.io / demo123 → should redirect to dashboard
- [ ] protected route: try to visit /dashboard while logged out → should redirect to login
- [ ] navigation: logged in user can navigate between dashboard pages → should work smoothly
- [ ] refresh: refresh page while on dashboard → should stay on dashboard if still authenticated
- [ ] logout: logout from dashboard → should redirect to login
- [ ] no crashes: no simultaneous loading of multiple pages

## verification

both servers running:

- frontend: http://localhost:5174/
- backend: http://localhost:8088/

no typescript errors
no runtime errors in console
all commits pushed to origin/feat/calculated-mock-data-and-dashboard-completion
