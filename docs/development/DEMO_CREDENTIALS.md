# Demo Credentials

For testing the Tracebase dashboard locally, use these credentials:

## Login Information

**Email:** `demo@tracebase.io`
**Password:** `demo1234`

## How It Works

The demo authentication bypasses the backend API for quick testing:

1. When you enter the demo credentials on the login page, the app:
   - Calls the `loginDemo()` method in the auth store
   - Creates a mock authentication token
   - Sets up a mock user profile (role: admin)
   - Saves auth state to localStorage via Zustand persist middleware
   - Redirects you to the dashboard

2. The auth state persists across page refreshes using localStorage

3. Protected routes require authentication - if not logged in, you'll be redirected to `/login`

## Recent Fixes

**Authentication Fix (2025-10-31)**: Fixed login redirect bug where users were being redirected back to login after entering demo credentials. The issue was caused by incorrectly calling `setState()` on the Zustand hook instead of using the store's proper update mechanism. Now uses dedicated `loginDemo()` method that properly triggers Zustand's persist middleware.

## Testing the Dashboard

1. Start the dev servers:
   ```bash
   # Backend
   cd backend && python -m uvicorn main:app --reload --port 8088

   # Frontend
   cd frontend && npm run dev
   ```

2. Open http://localhost:5174 in your browser

3. You'll be redirected to the login page

4. Enter the demo credentials above

5. You'll be redirected to the dashboard home page

## Dashboard Features

Once logged in, you can access:

- **Dashboard Home** - Overview with key metrics and analytics
- **Consents** - View and manage consent records
- **Policies** - Create and edit consent policies
- **Analytics** - Detailed analytics and charts
- **API Keys** - Manage API keys for integration
- **Settings** - Company and account settings

## Notes

- Demo credentials are hardcoded in `frontend/src/pages/Login.tsx`
- For real production auth, the app will use the backend `/api/v1/auth/login` endpoint
- Auth state is managed by Zustand store in `frontend/src/store/authStore.ts`
- Routes are protected by `frontend/src/components/common/ProtectedRoute.tsx`
