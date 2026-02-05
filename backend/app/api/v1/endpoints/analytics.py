from fastapi import APIRouter, HTTPException, status, Depends, Query
import logging
from datetime import datetime

from app.core.security import get_api_key, get_current_user, get_current_user_or_api_key

logger = logging.getLogger(__name__)

router = APIRouter()

# Base configuration for analytics data generation
BASE_CONFIG = {
    'total_consents': 15247,
    'active_consents_percentage': 0.977,  # 97.7% active rate
    'revocation_rate_percentage': 0.023,  # 2.3% revocation rate
    'pending_anchors_percentage': 0.0058,  # 0.58% pending (89/15247)
    'monthly_growth_rate': 0.138,  # 13.8% growth rate this month
}

def get_analytics_data(time_range: str = "30d"):
    """
    Calculate analytics data from base configuration, scaled to the requested
    time window.  The BASE_CONFIG totals represent the 1-year (lifetime) view;
    shorter ranges show proportionally less historical activity.

    Supported time_range values: 7d, 30d, 90d, 1y
    """
    # Extract base config
    total_consents = BASE_CONFIG['total_consents']
    active_percentage = BASE_CONFIG['active_consents_percentage']
    revocation_percentage = BASE_CONFIG['revocation_rate_percentage']
    pending_percentage = BASE_CONFIG['pending_anchors_percentage']
    growth_rate = BASE_CONFIG['monthly_growth_rate']

    # --- time-range scaling factors ---
    # These control how much of the cumulative total is "visible" in each window.
    # 1y = full dataset; shorter ranges show recent activity only.
    RANGE_MONTHS = {"7d": 7/30, "30d": 1, "90d": 3, "1y": 12}
    range_months = RANGE_MONTHS.get(time_range, 1)

    # Compound monthly rate from the 6-month cumulative growth_rate
    monthly_avg_rate = (1 + growth_rate) ** (1/6) - 1

    # "New in this window" = total minus what existed range_months ago
    total_at_window_start = round(total_consents / ((1 + monthly_avg_rate) ** range_months))
    new_in_window = total_consents - total_at_window_start

    # Calculate derived values (always against the full total for snapshot metrics)
    active_consents = round(total_consents * active_percentage)
    revoked_consents = total_consents - active_consents
    pending_anchors = round(total_consents * pending_percentage)
    anchored_consents = total_consents - pending_anchors

    # Monthly / weekly growth (relative to the current window)
    last_month_total = round(total_consents / (1 + monthly_avg_rate))
    this_month_new = total_consents - last_month_total
    growth_percentage = monthly_avg_rate * 100

    weekly_growth_rate = monthly_avg_rate / 4
    last_week_total = round(total_consents / (1 + weekly_growth_rate))
    this_week_new = total_consents - last_week_total

    # --- historical_data: number of months to show depends on time_range ---
    ALL_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    RANGE_HISTORY_MONTHS = {"7d": 1, "30d": 1, "90d": 3, "1y": 12}
    history_count = RANGE_HISTORY_MONTHS.get(time_range, 6)
    # Pick the last history_count months (ending at Dec for consistency)
    months = ALL_MONTHS[-history_count:]

    historical_data = []
    current = total_consents
    for i in range(len(months) - 1, -1, -1):
        historical_data.insert(0, {
            'month': months[i],
            'total': round(current),
            'active': round(current * active_percentage),
            'revoked': round(current * revocation_percentage),
            'pending': round(current * pending_percentage),
        })
        current = current / (1 + monthly_avg_rate)

    # Purpose breakdown (must add up to total_consents)
    # Calculate first 4 normally, set last to remainder to ensure exact sum
    count_ml = round(total_consents * 0.42)
    count_analytics = round(total_consents * 0.28)
    count_product = round(total_consents * 0.18)
    count_marketing = round(total_consents * 0.08)
    count_sharing = total_consents - (count_ml + count_analytics + count_product + count_marketing)
    
    purpose_breakdown = [
        {'purpose': 'ML Training', 'count': count_ml, 'percentage': 42},
        {'purpose': 'Analytics', 'count': count_analytics, 'percentage': 28},
        {'purpose': 'Product Improvement', 'count': count_product, 'percentage': 18},
        {'purpose': 'Marketing', 'count': count_marketing, 'percentage': 8},
        {'purpose': 'Data Sharing', 'count': count_sharing, 'percentage': 4},
    ]

    # Data type breakdown (must add up to total_consents)
    # Calculate first 4 normally, set last to remainder to ensure exact sum
    count_chat = round(total_consents * 0.38)
    count_profile = round(total_consents * 0.25)
    count_usage = round(total_consents * 0.20)
    count_voice = round(total_consents * 0.12)
    count_location = total_consents - (count_chat + count_profile + count_usage + count_voice)
    
    data_type_breakdown = [
        {'type': 'Chat Messages', 'count': count_chat, 'percentage': 38},
        {'type': 'User Profile', 'count': count_profile, 'percentage': 25},
        {'type': 'Usage Data', 'count': count_usage, 'percentage': 20},
        {'type': 'Voice Recordings', 'count': count_voice, 'percentage': 12},
        {'type': 'Location Data', 'count': count_location, 'percentage': 5},
    ]

    # Status breakdown
    status_breakdown = [
        {'status': 'Active', 'count': active_consents, 'percentage': round(active_percentage * 100, 1)},
        {'status': 'Revoked', 'count': revoked_consents, 'percentage': round(revocation_percentage * 100, 1)},
    ]

    # User engagement segments
    user_segments = [
        {
            'segment': 'Highly Engaged',
            'consents': round(total_consents * 0.35),
            'avg_per_user': 4.2,
            'revocation_rate': 0.8,
        },
        {
            'segment': 'Moderate Users',
            'consents': round(total_consents * 0.42),
            'avg_per_user': 2.1,
            'revocation_rate': 1.9,
        },
        {
            'segment': 'Low Activity',
            'consents': round(total_consents * 0.18),
            'avg_per_user': 1.2,
            'revocation_rate': 4.5,
        },
        {
            'segment': 'One-time Users',
            'consents': round(total_consents * 0.05),
            'avg_per_user': 1.0,
            'revocation_rate': 8.2,
        },
    ]

    return {
        'summary': {
            'total_consents': total_consents,
            'active_consents': active_consents,
            'revoked_consents': revoked_consents,
            'revocation_rate': revocation_percentage * 100,
            'pending_anchors': pending_anchors,
            'anchored_consents': anchored_consents,
            'anchoring_success_rate': (anchored_consents / total_consents) * 100,
            'new_in_window': new_in_window,
            'this_month_new': this_month_new,
            'growth_percentage': growth_percentage,
            'this_week_new': this_week_new,
            'weekly_growth_rate': weekly_growth_rate * 100,
            'active_rate_percentage': active_percentage * 100,
        },
        'historical_data': historical_data,
        'purpose_breakdown': purpose_breakdown,
        'data_type_breakdown': data_type_breakdown,
        'status_breakdown': status_breakdown,
        'user_segments': user_segments,
    }


@router.get("/analytics")
async def get_analytics(
    time_range: str = Query(default="30d", pattern="^(7d|30d|90d|1y)$"),
    current_user: dict = Depends(get_current_user_or_api_key)
):
    """
    Get comprehensive analytics data for the Analytics page.
    
    Supports both JWT token (dashboard) and API key (SDK) authentication.
    """
    try:
        analytics_data = get_analytics_data(time_range)
        return {
            'success': True,
            'data': analytics_data,
            'time_range': time_range,
            'timestamp': datetime.utcnow().isoformat()
        }
    except Exception as e:
        logger.error(f"Error fetching analytics: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch analytics: {str(e)}"
        )

@router.get("/analytics/dashboard")
async def get_dashboard_analytics(
    current_user: dict = Depends(get_current_user_or_api_key)
):
    """
    Get simplified analytics data for dashboard home page.
    Returns key metrics with calculated values.
    
    Now supports both JWT token (dashboard) and API key (SDK) authentication.
    """
    try:
        analytics_data = get_analytics_data()
        summary = analytics_data['summary']

        return {
            'success': True,
            'data': {
                'total_consents': summary['total_consents'],
                'active_consents': summary['active_consents'],
                'revocation_rate': summary['revocation_rate'],
                'pending_anchors': summary['pending_anchors'],
                'this_month_new': summary['this_month_new'],
                'growth_percentage': summary['growth_percentage'],
                'active_rate_percentage': summary['active_rate_percentage'],
                'anchoring_success_rate': summary['anchoring_success_rate'],
            },
            'timestamp': datetime.utcnow().isoformat(),
        }
    except Exception as e:
        logger.error(f"Error fetching dashboard analytics: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch dashboard analytics: {str(e)}"
        )
