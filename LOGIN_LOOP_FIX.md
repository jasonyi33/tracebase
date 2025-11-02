# login loop fix summary

## problem

after logging in, users were redirected to dashboard for a split second, then immediately redirected back to login page, creating an infinite loop. this happened with both demo login and regular login.

## root causes

### 1. api client token mismatch

the api client was looking for the auth token in `localStorage.getItem('authToken')`, but zustand persist saves it under the key `tracebase-auth` as a json object. this meant:

- login sets token in zustand store
- zustand persist saves to `tracebase-auth` in localstorage
- api client can't find token (looking in wrong place)
- api requests fail with 401
- app thinks user is not authenticated

### 2. token not set in api client after login

the `loginDemo()` function set the auth state but didn't call `apiClient.setAuthToken()`, so the api client's authorization header was never updated with the new token.

### 3. token not restored on page refresh

when the zustand store rehydrated from localstorage, it didn't restore the token in the api client, so subsequent api calls would fail.

### 4. navigation timing issue

the login page was calling `navigate()` immediately after `loginDemo()`, but react's rendering is asynchronous. the protectedroute component might render with the old state (not authenticated) before the state update propagated, causing an immediate redirect back to login.

## fixes applied

### 1. fix api client to read from zustand persist storage

updated the api client's request interceptor to:

- first try to get token from zustand persist storage (`tracebase-auth`)
- parse the json and extract `state.token`
- fallback to direct `authToken` key if needed

```typescript
try {
  const stored = localStorage.getItem("tracebase-auth");
  if (stored) {
    const parsed = JSON.parse(stored);
    authToken = parsed.state?.token;
  }
} catch (e) {
  authToken = localStorage.getItem("authToken");
}
```

### 2. remove automatic redirect on 401 errors

removed `window.location.href = '/login'` from api client error handler. react router's protectedroute should handle auth redirects, not the api client.

### 3. set token in api client during login

updated `loginDemo()` to call `apiClient.setAuthToken(mockToken)` after creating the token, ensuring the api client's authorization header is set.

### 4. restore token on rehydration

updated the `onRehydrateStorage` callback to restore the token in the api client:

```typescript
if (state.token) {
  apiClient.setAuthToken(state.token);
}
```

### 5. use useeffect for navigation after auth confirmation

instead of navigating immediately after login, use a useeffect that watches for authentication:

- set `shouldNavigate` flag after login
- useeffect triggers when both `shouldNavigate` and `isAuthenticated` are true
- this ensures react has fully processed the state update before navigation

```typescript
useEffect(() => {
  if (shouldNavigate && isAuthenticated) {
    navigate(from, { replace: true });
    setShouldNavigate(false);
  }
}, [shouldNavigate, isAuthenticated, navigate, from]);
```

### 6. add debug logging

added console.log statements to track auth flow:

- protectedroute logs auth status and navigation decisions
- auth store logs login completion
- login page logs when demo/real login is initiated

## commits made (4 total)

1. `fix api client to read token from zustand persist storage`
2. `ensure api client token is set on login and rehydration`
3. `add debug logging to track auth state during login flow`
4. `use useeffect to navigate after auth state confirms authenticated`

all commits pushed to `origin/feat/calculated-mock-data-and-dashboard-completion`

## testing instructions

1. **clear browser storage** (important!)

   - open devtools → application tab
   - clear localstorage
   - clear session storage
   - hard refresh (cmd+shift+r)

2. **test demo login**

   - visit http://localhost:5174/
   - should redirect to /login
   - enter demo@tracebase.io / demo123
   - click login
   - should navigate to /dashboard and stay there
   - refresh page - should stay on dashboard
   - check console for debug logs

3. **test logout**

   - click logout in header
   - should redirect to /login
   - check localstorage is cleared

4. **test protected routes**

   - while logged out, try to visit /dashboard directly
   - should redirect to /login
   - login again
   - should go to /dashboard

5. **verify no infinite loop**
   - after login, watch url bar
   - should not flash between /login and /dashboard
   - should land on /dashboard and stay there

## current status

✅ frontend running on http://localhost:5174/
✅ backend running on http://localhost:8088/
✅ all fixes committed and pushed
✅ debug logging active for testing
✅ token persistence fixed
✅ navigation timing fixed

## debug logs to watch for

when you login, you should see:

```
[Login] Demo login initiated
[AuthStore] loginDemo called
[AuthStore] loginDemo completed, isAuthenticated set to true
[Login] Navigating to: /dashboard
[ProtectedRoute] isAuthenticated: true location: /dashboard
[ProtectedRoute] Authenticated, rendering Outlet
```

if you see multiple protectedroute logs with `isAuthenticated: false`, that indicates the state isn't persisting correctly.

## next steps

test the login flow and let me know if:

1. login works and you stay on dashboard
2. you see any errors in console
3. the debug logs show the expected flow
4. refresh keeps you logged in

once confirmed working, i can remove the debug console.log statements.
