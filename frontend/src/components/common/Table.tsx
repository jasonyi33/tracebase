import React, { useState, useMemo } from 'react';

interface Column<T> {
  header: string;
  accessor: keyof T | ((data: T) => React.ReactNode);
  sortable?: boolean;
  className?: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyField: keyof T;
  onRowClick?: (item: T) => void;
  isLoading?: boolean;
  noDataMessage?: string;
  className?: string;
  rowClassName?: string | ((item: T, index: number) => string);
}

const Table = <T extends Record<string, any>>({
  columns,
  data,
  keyField,
  onRowClick,
  isLoading = false,
  noDataMessage = 'No data available',
  className = '',
  rowClassName = '',
}: TableProps<T>) => {
  const [sortConfig, setSortConfig] = useState<{
    key: keyof T | null;
    direction: 'asc' | 'desc';
  }>({ key: null, direction: 'asc' });

  // Handle sorting
  const requestSort = (key: keyof T) => {
    let direction: 'asc' | 'desc' = 'asc';
    
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    
    setSortConfig({ key, direction });
  };

  // Get sorted data
  const sortedData = useMemo(() => {
    if (sortConfig.key === null) return data;
    
    return [...data].sort((a, b) => {
      if (a[sortConfig.key!] === b[sortConfig.key!]) return 0;
      
      if (sortConfig.direction === 'asc') {
        return a[sortConfig.key!] < b[sortConfig.key!] ? -1 : 1;
      } else {
        return a[sortConfig.key!] > b[sortConfig.key!] ? -1 : 1;
      }
    });
  }, [data, sortConfig]);

  // Get sort direction icon
  const getSortDirectionIcon = (key: keyof T | ((data: T) => React.ReactNode)) => {
    if (typeof key === 'function') return null;
    
    if (sortConfig.key === key) {
      return sortConfig.direction === 'asc' 
        ? '↑' 
        : '↓';
    }
    return null;
  };

  const getRowClassName = (item: T, index: number): string => {
    if (typeof rowClassName === 'function') {
      return rowClassName(item, index);
    }
    return rowClassName;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((column, index) => {
              const accessor = typeof column.accessor === 'function' 
                ? `col-${index}` 
                : column.accessor as string;
              
              return (
                <th
                  key={accessor}
                  scope="col"
                  className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${column.className || ''}`}
                  onClick={() => {
                    if (column.sortable && typeof column.accessor !== 'function') {
                      requestSort(column.accessor);
                    }
                  }}
                  style={{
                    cursor: column.sortable ? 'pointer' : 'default',
                  }}
                >
                  <div className="flex items-center space-x-1">
                    <span>{column.header}</span>
                    {column.sortable && (
                      <span className="text-gray-400">
                        {getSortDirectionIcon(column.accessor)}
                      </span>
                    )}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        
        <tbody className="bg-white divide-y divide-gray-200">
          {sortedData.length > 0 ? (
            sortedData.map((item, index) => (
              <tr
                key={String(item[keyField])}
                onClick={() => onRowClick && onRowClick(item)}
                className={`${onRowClick ? 'cursor-pointer hover:bg-gray-50' : ''} ${getRowClassName(item, index)}`}
              >
                {columns.map((column, colIndex) => (
                  <td
                    key={colIndex}
                    className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                  >
                    {typeof column.accessor === 'function'
                      ? column.accessor(item)
                      : item[column.accessor]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="px-6 py-4 text-center text-sm text-gray-500">
                {noDataMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;