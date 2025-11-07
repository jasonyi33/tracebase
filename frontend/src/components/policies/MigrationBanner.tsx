import React, { useState, useEffect } from 'react';
import { AlertTriangle, X, ArrowRight } from 'lucide-react';

interface MigrationBannerProps {
  unmigratedCount: number;
  onStartMigration: () => void;
  onDismiss?: () => void;
}

const BANNER_DISMISSED_KEY = 'tracebase_migration_banner_dismissed';
const BANNER_DISMISSED_UNTIL_KEY = 'tracebase_migration_banner_dismissed_until';
const DISMISS_DURATION_DAYS = 7; // How long to hide banner after dismissal

export const MigrationBanner: React.FC<MigrationBannerProps> = ({
  unmigratedCount,
  onStartMigration,
  onDismiss
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if banner should be shown
    if (unmigratedCount === 0) {
      setIsVisible(false);
      return;
    }

    // Check if user has dismissed the banner
    const dismissedUntil = localStorage.getItem(BANNER_DISMISSED_UNTIL_KEY);
    if (dismissedUntil) {
      const dismissedUntilDate = new Date(dismissedUntil);
      if (dismissedUntilDate > new Date()) {
        setIsVisible(false);
        return;
      } else {
        // Dismiss period expired, clear storage
        localStorage.removeItem(BANNER_DISMISSED_KEY);
        localStorage.removeItem(BANNER_DISMISSED_UNTIL_KEY);
      }
    }

    setIsVisible(true);
  }, [unmigratedCount]);

  const handleDismiss = () => {
    // Set dismissal timestamp
    const dismissUntil = new Date();
    dismissUntil.setDate(dismissUntil.getDate() + DISMISS_DURATION_DAYS);

    localStorage.setItem(BANNER_DISMISSED_KEY, 'true');
    localStorage.setItem(BANNER_DISMISSED_UNTIL_KEY, dismissUntil.toISOString());

    setIsVisible(false);

    if (onDismiss) {
      onDismiss();
    }
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="bg-amber-50 border-l-4 border-amber-500 rounded-lg p-4 mb-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <AlertTriangle className="h-6 w-6 text-amber-600 mt-0.5" />
        </div>

        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-base font-semibold text-amber-900 mb-1">
                Action Required: Update Your Policies
              </h3>
              <p className="text-sm text-amber-800 mb-3">
                You have <span className="font-semibold">{unmigratedCount}</span>{' '}
                {unmigratedCount === 1 ? 'policy' : 'policies'} that need to be updated
                to specify a regulation type (GDPR, CCPA, LGPD, or PIPEDA). This ensures
                your policies are compliant with the applicable privacy regulations.
              </p>

              <div className="flex items-center gap-3">
                <button
                  onClick={onStartMigration}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors text-sm font-medium shadow-sm"
                >
                  Start Migration Wizard
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  onClick={handleDismiss}
                  className="text-sm text-amber-700 hover:text-amber-900 font-medium"
                >
                  Remind me later
                </button>
              </div>
            </div>

            <button
              onClick={handleDismiss}
              className="flex-shrink-0 text-amber-600 hover:text-amber-800 transition-colors ml-4"
              aria-label="Dismiss banner"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-amber-200">
        <div className="flex items-start gap-2 text-xs text-amber-700">
          <div className="flex-shrink-0 mt-0.5">
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <p>
            <strong>Note:</strong> Existing consents remain valid. This migration only
            updates your policy settings to ensure compliance with specific regulations.
          </p>
        </div>
      </div>
    </div>
  );
};
