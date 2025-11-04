"""
Mock Supabase client for testing purposes.
"""

class MockSupabase:
    def __init__(self, *args, **kwargs):
        self.tables = {}
        self.auth = MockAuth()

    def table(self, table_name):
        if table_name not in self.tables:
            self.tables[table_name] = MockTable(table_name)
        return self.tables[table_name]

    def from_(self, table_name):
        return self.table(table_name)


class MockTable:
    def __init__(self, name):
        self.name = name
        self.data = []
        self.filters = []
        self.selected_columns = None
        self.order_by_clause = None
        self.limit_value = None

    def insert(self, data):
        if isinstance(data, list):
            self.data.extend(data)
        else:
            self.data.append(data)
        return MockResponse(data)

    def select(self, columns="*"):
        clone = MockTable(self.name)
        clone.data = self.data
        clone.selected_columns = columns
        return clone

    def eq(self, column, value):
        clone = MockTable(self.name)
        clone.data = [item for item in self.data if item.get(column) == value]
        return clone

    def gte(self, column, value):
        """Greater than or equal to filter."""
        clone = MockTable(self.name)
        clone.data = [item for item in self.data if item.get(column) is not None and item.get(column) >= value]
        return clone

    def filter(self, column, operator, value):
        clone = MockTable(self.name)
        
        if operator == "eq":
            clone.data = [item for item in self.data if item.get(column) == value]
        elif operator == "neq":
            clone.data = [item for item in self.data if item.get(column) != value]
        elif operator == "gt":
            clone.data = [item for item in self.data if item.get(column) > value]
        elif operator == "lt":
            clone.data = [item for item in self.data if item.get(column) < value]
            
        return clone

    def order(self, column, desc=False, options=None):
        """Order results by column. Supports desc parameter or options dict."""
        clone = MockTable(self.name)
        clone.data = self.data
        # Support both desc kwarg and options dict for backwards compatibility
        if desc:
            reverse = True
        elif options and options.get('ascending') is False:
            reverse = True
        else:
            reverse = False
        clone.data = sorted(clone.data, key=lambda x: x.get(column, None) or "", reverse=reverse)
        return clone

    def limit(self, limit_value):
        clone = MockTable(self.name)
        clone.data = self.data[:limit_value]
        return clone

    def execute(self):
        return MockResponse(self.data)


class MockAuth:
    def __init__(self):
        self.users = []
        self.current_user = None

    def sign_up(self, credentials):
        user = {
            "id": f"user_{len(self.users) + 1}",
            "email": credentials.get("email"),
            "password": credentials.get("password"),
        }
        self.users.append(user)
        self.current_user = user
        return MockResponse({"user": user})

    def sign_in(self, credentials):
        for user in self.users:
            if user["email"] == credentials.get("email") and user["password"] == credentials.get("password"):
                self.current_user = user
                return MockResponse({"user": user})
        return MockResponse({"error": "Invalid credentials"}, status_code=400)


class MockResponse:
    def __init__(self, data, status_code=200):
        self.data = data
        self.status_code = status_code

    def json(self):
        return self.data


def create_client(*args, **kwargs):
    """Create a mock Supabase client for testing."""
    return MockSupabase(*args, **kwargs)
