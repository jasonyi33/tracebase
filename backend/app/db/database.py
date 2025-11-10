from supabase import create_client
from app.core.config import settings

_supabase = None

def get_supabase():
    """lazy initialize supabase client to allow test mocking"""
    global _supabase
    if _supabase is None:
        _supabase = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
    return _supabase