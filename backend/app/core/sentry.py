# Sentry Error Tracking Configuration
import sentry_sdk
from fastapi import FastAPI
from sentry_sdk.integrations.fastapi import FastApiIntegration
from sentry_sdk.integrations.asgi import SentryAsgiMiddleware
from sentry_sdk.integrations.sqlalchemy import SqlalchemyIntegration
from app.core.config import settings

def configure_sentry(app: FastAPI) -> None:
    """
    Configure Sentry SDK for error tracking and performance monitoring
    
    Args:
        app: FastAPI application instance
    """
    if not settings.SENTRY_DSN:
        return
        
    # Initialize Sentry with integrations for FastAPI and SQLAlchemy
    sentry_sdk.init(
        dsn=settings.SENTRY_DSN,
        environment=settings.ENVIRONMENT,
        traces_sample_rate=0.2,  # Capture 20% of transactions for performance monitoring
        profiles_sample_rate=0.1,  # Capture 10% of transactions for profiling
        integrations=[
            FastApiIntegration(transaction_style="endpoint"),
            SqlalchemyIntegration(),
        ],
        # Send user ID with events
        send_default_pii=True,
        # Ignore common health check errors
        ignore_errors=[
            "HTTPException",  # Don't report 4xx HTTP errors
        ],
    )
    
    # Add middleware to intercept ASGI requests and capture context
    app.add_middleware(SentryAsgiMiddleware)
    
    # Set release version if available
    if settings.VERSION:
        sentry_sdk.set_tag("release", settings.VERSION)
    
def set_user_context(user_id: str, company_id: str = None) -> None:
    """
    Set the user context for Sentry events
    
    Args:
        user_id: User ID string
        company_id: Optional company ID string
    """
    sentry_sdk.set_user({"id": user_id, "company_id": company_id})
    
def clear_user_context() -> None:
    """Clear the user context for Sentry events"""
    sentry_sdk.set_user(None)

def set_transaction_name(name: str) -> None:
    """
    Set a custom transaction name for the current operation
    
    Args:
        name: Transaction name string
    """
    sentry_sdk.set_tag("transaction", name)

def capture_message(message: str, level: str = "info", context: dict = None) -> None:
    """
    Capture a message in Sentry
    
    Args:
        message: Message string
        level: Severity level ('info', 'warning', 'error')
        context: Optional additional context
    """
    with sentry_sdk.push_scope() as scope:
        if context:
            for key, value in context.items():
                scope.set_extra(key, value)
        sentry_sdk.capture_message(message, level=level)

def capture_exception(e: Exception, context: dict = None) -> None:
    """
    Capture an exception in Sentry with additional context
    
    Args:
        e: Exception object
        context: Optional additional context
    """
    with sentry_sdk.push_scope() as scope:
        if context:
            for key, value in context.items():
                scope.set_extra(key, value)
        sentry_sdk.capture_exception(e)