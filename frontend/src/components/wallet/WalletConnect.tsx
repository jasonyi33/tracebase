import { useState } from 'react'
import { useWalletStore } from '../../store/walletStore'
import Button from '../common/Button'
import { logger } from '../../utils/logger'

export function WalletConnect() {
  const { isConnected, isConnecting, connect, disconnect, walletState, error } =
    useWalletStore()
  const [showDetails, setShowDetails] = useState(false)

  const handleConnect = async () => {
    try {
      await connect()
    } catch (error) {
      logger.error('Failed to connect wallet:', error)
    }
  }

  if (isConnected && walletState) {
    return (
      <div className="relative">
        <Button
          onClick={() => setShowDetails(!showDetails)}
          variant="outline"
          className="flex items-center gap-2"
        >
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="hidden sm:inline">
            {walletState.address?.slice(0, 6)}...
            {walletState.address?.slice(-4)}
          </span>
          <span className="sm:hidden">Connected</span>
        </Button>

        {showDetails && (
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                <h3 className="font-semibold text-gray-900">Midnight Lace</h3>
                <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-full">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                  Connected
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase">
                    Address
                  </label>
                  <p className="text-sm font-mono text-gray-900 mt-1 break-all">
                    {walletState.address}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-500 uppercase">
                    Network
                  </label>
                  <p className="text-sm text-gray-900 mt-1">
                    {walletState.chainId}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-200">
                <Button
                  onClick={async () => {
                    await disconnect()
                    setShowDetails(false)
                  }}
                  variant="outline"
                  className="w-full text-red-600 border-red-200 hover:bg-red-50"
                >
                  Disconnect Wallet
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Backdrop to close dropdown */}
        {showDetails && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowDetails(false)}
          />
        )}
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center gap-2">
        <div className="text-sm text-red-600">{error}</div>
        <Button
          onClick={handleConnect}
          variant="outline"
          className="border-red-200 text-red-600 hover:bg-red-50"
        >
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <Button
      onClick={handleConnect}
      disabled={isConnecting}
      className="flex items-center gap-2"
    >
      {isConnecting ? (
        <>
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          Connecting...
        </>
      ) : (
        <>
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
            />
          </svg>
          Connect Wallet
        </>
      )}
    </Button>
  )
}
