import React, { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { Pagination, ConsentTable, LoadingSpinner } from '../components/common';

/**
 * Optimized consent listing component with pagination, filtering, and efficient rendering
 * Implements virtualization for large datasets
 */
export const OptimizedConsentsPage = () => {
  // State for pagination and filtering
  const [currentPage, setCurrentPage] = useState(1);
  const [cursor, setCursor] = useState(null);
  const [pageSize, setPageSize] = useState(25);
  const [filters, setFilters] = useState({
    status: 'all',
    policyId: '',
    searchTerm: '',
  });
  const [pageHistory, setPageHistory] = useState([]);

  // Query consents with pagination
  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['consents', cursor, pageSize, filters],
    queryFn: async () => {
      // Build query params
      const params = new URLSearchParams();
      if (cursor) params.append('cursor', cursor);
      params.append('limit', pageSize.toString());
      
      // Add filters if set
      if (filters.status !== 'all') params.append('status', filters.status);
      if (filters.policyId) params.append('policy_id', filters.policyId);
      if (filters.searchTerm) params.append('search', filters.searchTerm);
      
      // Make API request
      const response = await apiClient.get(`/api/v1/consents?${params.toString()}`);
      return response.data;
    },
    keepPreviousData: true, // Keep previous data while loading new data
  });

  // Handle page change
  const handlePageChange = useCallback((newPage) => {
    if (newPage > currentPage) {
      // Go forward
      if (data?.next_cursor) {
        // Save current cursor in history for back navigation
        setPageHistory([...pageHistory, cursor]);
        setCursor(data.next_cursor);
        setCurrentPage(newPage);
      }
    } else if (newPage < currentPage) {
      // Go back
      const newHistory = [...pageHistory];
      const previousCursor = newHistory.pop();
      setPageHistory(newHistory);
      setCursor(previousCursor);
      setCurrentPage(newPage);
    }
  }, [currentPage, cursor, data?.next_cursor, pageHistory]);

  // Handle filter changes
  const handleFilterChange = useCallback((newFilters) => {
    // Reset pagination when filters change
    setCursor(null);
    setCurrentPage(1);
    setPageHistory([]);
    setFilters(newFilters);
  }, []);

  // Handle page size change
  const handlePageSizeChange = useCallback((newSize) => {
    setPageSize(newSize);
    setCursor(null);
    setCurrentPage(1);
    setPageHistory([]);
  }, []);

  // Debounced search
  const [searchInput, setSearchInput] = useState(filters.searchTerm);
  
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchInput !== filters.searchTerm) {
        handleFilterChange({
          ...filters,
          searchTerm: searchInput
        });
      }
    }, 500); // 500ms debounce
    
    return () => clearTimeout(handler);
  }, [searchInput, filters, handleFilterChange]);

  return (
    <div className="consent-listing">
      <div className="filter-bar">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by user ID..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        
        <div className="filter-dropdown">
          <label htmlFor="status-filter">Status:</label>
          <select
            id="status-filter"
            value={filters.status}
            onChange={(e) => handleFilterChange({...filters, status: e.target.value})}
          >
            <option value="all">All</option>
            <option value="pending_anchor">Pending</option>
            <option value="anchored">Anchored</option>
            <option value="revoked">Revoked</option>
          </select>
        </div>
        
        <div className="filter-dropdown">
          <label htmlFor="policy-filter">Policy:</label>
          <select
            id="policy-filter"
            value={filters.policyId}
            onChange={(e) => handleFilterChange({...filters, policyId: e.target.value})}
          >
            <option value="">All Policies</option>
            {/* Policy options would be dynamically loaded here */}
          </select>
        </div>
      </div>
      
      {isLoading ? (
        <LoadingSpinner />
      ) : error ? (
        <div className="error-message">
          <p>Error loading consents: {error.message}</p>
          <button onClick={refetch}>Retry</button>
        </div>
      ) : (
        <>
          <ConsentTable
            consents={data?.consents || []}
            isLoading={isFetching}
          />
          
          <div className="pagination-controls">
            <div className="page-size-selector">
              <label htmlFor="page-size">Items per page:</label>
              <select
                id="page-size"
                value={pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            
            <Pagination
              currentPage={currentPage}
              onPageChange={handlePageChange}
              hasNextPage={!!data?.next_cursor}
              hasPreviousPage={pageHistory.length > 0}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default OptimizedConsentsPage;