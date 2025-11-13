# frontend loading issue - bugfix summary

## problem

when navigating to http://localhost:5174/, users were stuck on a loading page indefinitely. the app would redirect from `/` to `/dashboard` but then show a perpetual loading spinner.

## root cause

the zustand persist middleware's `onRehydrateStorage` callback was incorrectly trying to call `useAuthStore.setState()` which doesn't work properly during rehydration. this caused the `_hasHydrated` flag to never be set to `true`, keeping the app in a permanent loading state.

## fixes applied

### 1. auth store hydration (commit: 0d61e06)

**file**: `frontend/src/store/authStore.ts`
**change**: fixed the `onRehydrateStorage` callback to properly set the `_hasHydrated` flag

```typescript
// before
onRehydrateStorage: () => {
  return (state, error) => {
    useAuthStore.setState({ _hasHydrated: true }); // doesn't work
  };
};

// after
onRehydrateStorage: () => {
  return (state) => {
    if (state) {
      state.setHasHydrated(true); // properly updates state
    }
  };
};
```

### 2. root redirect component (commit: af323cd)

**files**:

- `frontend/src/components/common/RootRedirect.tsx` (new)
- `frontend/src/App.tsx`

**change**: created a dedicated component that waits for auth state hydration before deciding where to redirect users

- unauthenticated users → `/login`
- authenticated users → `/dashboard`
- shows loading spinner while hydration is in progress

### 3. login page auto-redirect (commit: 078beb8)

**file**: `frontend/src/pages/Login.tsx`
**change**: added useEffect hook to automatically redirect already-authenticated users away from the login page

## testing

1. **start backend**:

   ```bash
   cd backend && python -m uvicorn main:app --reload --port 8088
   ```

2. **start frontend**:

   ```bash
   cd frontend && npm run dev
   ```

   - should run on http://localhost:5174/

3. **test unauthenticated flow**:

   - visit http://localhost:5174/
   - should briefly show loading spinner during hydration
   - should redirect to http://localhost:5174/login
   - no infinite loading

4. **test authentication**:

   - on login page, use demo credentials:
     - email: `demo@tracebase.io`
     - password: `demo123`
   - should redirect to http://localhost:5174/dashboard

5. **test authenticated flow**:

   - while logged in, visit http://localhost:5174/
   - should briefly show loading spinner during hydration
   - should redirect to http://localhost:5174/dashboard
   - no infinite loading

6. **test persistence**:
   - refresh the page while on dashboard
   - should remain authenticated (no redirect to login)
   - should render dashboard immediately after hydration

## technical details

### backend configuration

- running on port 8088
- proxied through vite dev server via `/api` prefix
- mock blockchain service enabled for development

### frontend configuration

- vite dev server on port 5174
- proxy config: `/api` → `http://localhost:8088`
- zustand persist using localStorage
- react router v7 for routing

## no errors found

- typescript compilation: ✓ no errors
- runtime: ✓ servers start successfully
- dependencies: ✓ installed with --legacy-peer-deps

## commits made

1. `0d61e06` - fix auth store hydration preventing app from loading
2. `af323cd` - add root redirect component to handle auth-based routing
3. `078beb8` - add auto redirect from login page for authenticated users
