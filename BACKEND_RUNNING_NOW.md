# ✅ Backend is Running - Test Instructions

## Backend Status: RUNNING ✅

The backend server is now operational at: **http://localhost:8000**

```
✅ Started server process [55395]
✅ Connected to Supabase
✅ Database connection available
✅ Mock blockchain service initialized
✅ Application startup complete
```

---

## 🧪 How to Test Consent Recording

### Option 1: Test via Frontend UI (RECOMMENDED)

1. **Open your browser** to: http://localhost:5174/dashboard/consents

2. **Click "Record Consent"** button (blue button in top-right)

3. **Fill out the form**:
   - **User ID**: Enter anything (e.g., "user-123")
   - **Policy**: Select from dropdown
   - **Purposes**: Check the boxes that appear
   - **Data Types**: Check the boxes that appear
   - **Retention Period**: Select from dropdown

4. **Click "Record Consent"** and watch it process

5. **Check browser console** (F12 → Console tab) for detailed logs

### Option 2: Test via Command Line

Open a **NEW terminal** (don't close the backend terminal) and run:

```bash
curl -X POST http://localhost:8000/api/v1/consent \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer demo_dev_token" \
  -d '{
    "user_id": "test-user-123",
    "policy_id": "550e8400-e29b-41d4-a716-446655440000",
    "purposes": ["ml_training"],
    "data_types": ["chat_messages"],
    "retention_period": "2_years"
  }'
```

---

## 🔍 What Should Happen

### Success Flow:
```
Step 1: Frontend → Backend API (POST /api/v1/consent)
   ✅ Demo token accepted
   ✅ Consent record created in Supabase
   ✅ Returns: { consent_id, proof_hash, status: "pending_anchor" }

Step 2: Frontend → Contract Service (blockchain)
   ✅ Calls contractService.recordConsent()
   ✅ Mock blockchain returns transaction ID
   ✅ Returns: { transactionId, success: true }

Step 3: Frontend → Backend API (PATCH /api/v1/consent/{id}/anchor)
   ✅ Updates consent with blockchain transaction ID
   ✅ Status changes to "anchored"
   ✅ Shows success message to user
```

### What You'll See:
- ✅ "Consent recorded successfully!" message
- ✅ Consent ID displayed
- ✅ Transaction ID shown
- ✅ New consent appears in the table

---

## 🐛 If You See Errors

### Check Backend Logs
The backend terminal (where uvicorn is running) will show:
- ⚠️ Any authentication errors
- ⚠️ Database connection issues
- ⚠️ API request/response details

### Check Browser Console
Press F12 → Console tab to see:
- 📝 Step-by-step progress logs
- ❌ Any JavaScript errors
- 🌐 Network requests (Network tab)

### Common Issues:

**1. "Failed to Record Consent"**
- Check backend is running: `lsof -i:8000` should show a process
- Check backend logs for errors

**2. "Network Error" / "ECONNREFUSED"**
- Backend stopped - restart it
- Wrong port - ensure backend is on 8000, frontend on 5174

**3. "500 Internal Server Error"**
- Check backend logs for Python exceptions
- Verify Supabase credentials in `.env`
- Ensure demo token is being used: `Bearer demo_dev_token`

---

## ⚙️ Backend Configuration

Your backend is using:
- **Demo Mode**: ✅ Enabled (bypasses Supabase auth)
- **Debug Mode**: ✅ Enabled
- **Mock Blockchain**: ✅ Active (no real transactions)
- **Port**: 8000
- **Auto-reload**: ✅ Enabled (restarts on code changes)

---

## 📋 Quick Commands

### Check if backend is running:
```bash
lsof -i:8000
```

### View backend logs in real-time:
```bash
# Logs are in the terminal where uvicorn is running
# Or check server.log:
tail -f /Users/amogh/Projects/tracebase/backend/server.log
```

### Restart backend if needed:
```bash
# Kill existing process
pkill -9 -f "uvicorn.*8000"

# Start fresh
cd /Users/amogh/Projects/tracebase/backend
python -m uvicorn main:app --reload --port 8000
```

---

## 🎯 Current Status Summary

| Component | Status | Details |
|-----------|--------|---------|
| Backend API | ✅ Running | Port 8000, demo mode enabled |
| Database | ✅ Connected | Supabase with your credentials |
| Auth | ✅ Demo Mode | Using `demo_dev_token` |
| Blockchain | ✅ Mock | Mock service for testing |
| Frontend | ⏳ Check | Should be on port 5174 |

---

## 🚀 Ready to Test!

**The backend is running and ready.** Try recording a consent through the frontend UI now!

If you encounter any errors, check:
1. Backend terminal for Python errors
2. Browser console (F12) for JavaScript errors
3. The error message shown in the UI

Let me know what happens! 🎉
