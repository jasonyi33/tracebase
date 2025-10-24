// This script helps bypass authentication in development mode
// by setting mock authentication data in localStorage

const mockAuthData = {
  user: {
    id: "test-admin-123",
    email: "admin@tracebase.io",
    company_id: "company-123",
    role: "admin"
  },
  isAuthenticated: true,
  token: "mock-jwt-token-for-development",
  state: {
    user: {
      id: "test-admin-123",
      email: "admin@tracebase.io", 
      company_id: "company-123",
      role: "admin"
    },
    isAuthenticated: true,
    isLoading: false,
    error: null,
    token: "mock-jwt-token-for-development"
  }
};

// Set the mock authentication data in localStorage
localStorage.setItem('auth-storage', JSON.stringify(mockAuthData));
console.log('Mock authentication data set in localStorage');
console.log('You can now reload the page and should be redirected to the dashboard');