import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import apiClient from '../../api/client'
import { logger } from '../../utils/logger'

interface SearchResult {
  type: 'consent' | 'policy' | 'user'
  id: string
  title: string
  subtitle: string
  link: string
}

interface SearchDropdownProps {
  isOpen: boolean
  onClose: () => void
}

const SearchDropdown = ({ isOpen, onClose }: SearchDropdownProps) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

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
    const searchDebounced = setTimeout(async () => {
      if (query.trim().length < 2) {
        setResults([])
        return
      }

      setIsLoading(true)
      try {
        // Search consents
        const consentsResponse = await apiClient.searchConsents(query)
        const consentResults: SearchResult[] = consentsResponse.data.map(
          (consent: any) => ({
            type: 'consent' as const,
            id: consent.consent_id,
            title: `Consent ${consent.consent_id.slice(0, 8)}`,
            subtitle: `User: ${consent.user_id_hash.slice(0, 16)}... • ${new Date(consent.created_at).toLocaleDateString()}`,
            link: `/dashboard/consents/${consent.consent_id}`,
          })
        )

        // Search policies
        const policiesResponse = await apiClient.searchPolicies(query)
        const policyResults: SearchResult[] = policiesResponse.data.map(
          (policy: any) => ({
            type: 'policy' as const,
            id: policy.policy_id,
            title: policy.name,
            subtitle: `Version ${policy.version} • ${policy.available_purposes.length} purposes`,
            link: `/dashboard/policies/${policy.policy_id}`,
          })
        )

        setResults([...policyResults, ...consentResults].slice(0, 10))
      } catch (error) {
        logger.error('Search failed:', error)
        setResults([])
      } finally {
        setIsLoading(false)
      }
    }, 300)

    return () => clearTimeout(searchDebounced)
  }, [query])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(prev =>
        Math.min(prev + 1, Math.max(0, results.length - 1))
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(prev => Math.max(prev - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (results[selectedIndex]) {
        navigate(results[selectedIndex].link)
        onClose()
      }
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  const handleResultClick = (result: SearchResult) => {
    navigate(result.link)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div
      ref={dropdownRef}
      className="absolute top-full left-0 right-0 mt-2 bg-dark-300 border border-violet-600/20 rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto"
    >
      <div className="p-2">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search consents, policies..."
          className="w-full py-2 px-4 rounded-lg bg-dark-400/50 border border-violet-600/20 text-white/90
                     focus:outline-none focus:ring-1 focus:ring-violet-500 text-sm tracking-tight placeholder:text-white/40"
        />
      </div>

      {isLoading && (
        <div className="p-4 text-center text-white/50 text-sm">
          Searching...
        </div>
      )}

      {!isLoading && query.length >= 2 && results.length === 0 && (
        <div className="p-4 text-center text-white/50 text-sm">
          No results found
        </div>
      )}

      {!isLoading && results.length > 0 && (
        <div className="py-1">
          {results.map((result, index) => (
            <button
              key={result.id}
              onClick={() => handleResultClick(result)}
              className={`w-full px-4 py-3 text-left hover:bg-dark-200 transition-colors duration-150
                ${index === selectedIndex ? 'bg-dark-200' : ''}`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center
                  ${result.type === 'consent' ? 'bg-violet-500/20' : 'bg-blue-500/20'}`}
                >
                  {result.type === 'consent' ? (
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
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  ) : (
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
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-white/90 truncate">
                    {result.title}
                  </div>
                  <div className="text-xs text-white/50 truncate">
                    {result.subtitle}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {query.length < 2 && (
        <div className="p-4 text-center text-white/50 text-xs">
          Type at least 2 characters to search
        </div>
      )}
    </div>
  )
}

export default SearchDropdown
