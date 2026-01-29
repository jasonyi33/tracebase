from fastapi import APIRouter, HTTPException, status
import logging

from app.schemas.waitlist import WaitlistCreate, WaitlistResponse
from app.db.database import get_supabase

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/waitlist", response_model=WaitlistResponse, status_code=status.HTTP_201_CREATED)
def join_waitlist(request: WaitlistCreate):
    """
    Add a user to the waitlist.

    This is a public endpoint - no authentication required.
    """
    try:
        supabase = get_supabase()

        # Check for duplicate email
        existing = supabase.table("waitlist").select("id").eq("email", request.email).execute()

        if existing.data:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This email is already on the waitlist"
            )

        # Insert into waitlist table
        waitlist_data = {
            "email": request.email,
            "name": request.name
        }

        result = supabase.table("waitlist").insert(waitlist_data).execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to add to waitlist"
            )

        logger.info(f"New waitlist signup: {request.email}")

        return result.data[0]

    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Waitlist signup error")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to join waitlist"
        ) from e
