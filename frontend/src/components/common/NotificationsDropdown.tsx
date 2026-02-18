import { useState, useEffect, useRef } from 'react'
import apiClient from '../../api/client'
import { logger } from '../../utils/logger'

interface Notification {
  id: string
  type:
    | 'consent_created'
    | 'consent_anchored'
    | 'consent_revoked'
    | 'policy_created'
    | 'api_error'
  title: string
  message: string
  timestamp: string
  read: boolean
  link?: string
}

interface NotificationsDropdownProps {
  isOpen: boolean
  onClose: () => void
}

const NotificationsDropdown = ({
  isOpen,
  onClose,
}: NotificationsDropdownProps) => {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose])

  useEffect(() => {
    if (isOpen) {
      fetchNotifications()
    }
  }, [isOpen])

  const fetchNotifications = async () => {
    setIsLoading(true)
    try {
      const response = await apiClient.getNotifications()
      setNotifications(response.data)
      const unread = response.data.filter((n: Notification) => !n.read).length
      setUnreadCount(unread)
    } catch (error) {
      logger.error('failed to fetch notifications:', error)
      // fallback to empty notifications
      setNotifications([])
      setUnreadCount(0)
    } finally {
      setIsLoading(false)
    }
  }

  const markAsRead = async (notificationId: string) => {
    try {
      await apiClient.markNotificationRead(notificationId)
      setNotifications(prev =>
        prev.map(n => (n.id === notificationId ? { ...n, read: true } : n))
      )
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (error) {
      logger.error('failed to mark notification as read:', error)
    }
  }

  const markAllAsRead = async () => {
    try {
      await apiClient.markAllNotificationsRead()
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      setUnreadCount(0)
    } catch (error) {
      logger.error('failed to mark all as read:', error)
    }
  }

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'consent_created':
        return (
          <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
            <svg
              className="w-4 h-4 text-green-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
        )
      case 'consent_anchored':
        return (
          <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
            <svg
              className="w-4 h-4 text-blue-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
        )
      case 'consent_revoked':
        return (
          <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
            <svg
              className="w-4 h-4 text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
        )
      case 'policy_created':
        return (
          <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center">
            <svg
              className="w-4 h-4 text-violet-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
        )
      case 'api_error':
        return (
          <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center">
            <svg
              className="w-4 h-4 text-orange-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
        )
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  if (!isOpen) return null

  return (
    <div
      ref={dropdownRef}
      className="absolute top-full right-0 mt-2 w-96 bg-dark-300 border border-violet-600/20 rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto"
    >
      {/* Header */}
      <div className="p-4 border-b border-violet-600/10 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white/90">notifications</h3>
          {unreadCount > 0 && (
            <p className="text-xs text-white/50">{unreadCount} unread</p>
          )}
        </div>
        {notifications.length > 0 && unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
          >
            mark all read
          </button>
        )}
      </div>

      {/* Notifications list */}
      {isLoading ? (
        <div className="p-8 text-center text-white/50 text-sm">
          loading notifications...
        </div>
      ) : notifications.length === 0 ? (
        <div className="p-8 text-center text-white/50 text-sm">
          no notifications yet
        </div>
      ) : (
        <div className="py-1">
          {notifications.map(notification => (
            <button
              key={notification.id}
              onClick={async () => {
                if (!notification.read) {
                  try {
                    await markAsRead(notification.id)
                  } catch (err) {
                    logger.error(
                      'failed to mark notification as read before navigation:',
                      err
                    )
                  }
                }
                if (notification.link) {
                  window.location.href = notification.link
                }
              }}
              className={`w-full px-4 py-3 text-left hover:bg-dark-200 transition-colors duration-150 border-b border-violet-600/5
                ${!notification.read ? 'bg-violet-500/5' : ''}`}
            >
              <div className="flex items-start gap-3">
                {getNotificationIcon(notification.type)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-sm font-medium text-white/90 truncate">
                      {notification.title}
                    </div>
                    {!notification.read && (
                      <div className="w-2 h-2 rounded-full bg-violet-500 flex-shrink-0 ml-2" />
                    )}
                  </div>
                  <div className="text-xs text-white/60 line-clamp-2 mb-1">
                    {notification.message}
                  </div>
                  <div className="text-xs text-white/40">
                    {formatTimestamp(notification.timestamp)}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Footer */}
      {notifications.length > 0 && (
        <div className="p-2 border-t border-violet-600/10">
          <button className="w-full py-2 text-xs text-violet-400 hover:text-violet-300 transition-colors">
            view all notifications
          </button>
        </div>
      )}
    </div>
  )
}

export default NotificationsDropdown
