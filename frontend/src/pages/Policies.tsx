import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePolicies } from '../hooks/usePolicies';
import Button from '../components/common/Button';
import type { ConsentPolicy } from '../types';

const PoliciesPage: React.FC = () => {
  const { 
    policies, 
    isLoading, 
    error 
  } = usePolicies();
  
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  
  // Filter policies based on search query and active status
  const filteredPolicies = policies.filter(policy => {
    const matchesSearch = policy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          policy.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = showInactive ? true : policy.is_active;
    return matchesSearch && matchesStatus;
  });
  
  const handleCreatePolicy = () => {
    navigate('/dashboard/policies/create');
  };

  const handleRowClick = (policy: ConsentPolicy) => {
    navigate(`/dashboard/policies/${policy.id}`);
  };
  
  if (isLoading) {
    return <div className="flex justify-center items-center h-full">Loading policies...</div>;
  }

  if (error) {
    return <div className="text-red-500 p-4">Error loading policies: {error.toString()}</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Consent Policies</h1>
        <Button onClick={handleCreatePolicy}>Create New Policy</Button>
      </div>
      
      <div className="mb-4 flex flex-wrap gap-4 items-center">
        <div className="flex-1 min-w-[300px]">
          <input
            type="text"
            placeholder="Search policies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="showInactive"
            checked={showInactive}
            onChange={(e) => setShowInactive(e.target.checked)}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
          />
          <label htmlFor="showInactive" className="text-sm text-gray-700">
            Show inactive policies
          </label>
        </div>
      </div>
      
      {filteredPolicies.length === 0 ? (
        <div className="bg-gray-50 p-8 rounded-lg text-center">
          <p className="text-gray-500 mb-4">No policies found.</p>
          <Button onClick={handleCreatePolicy}>Create Your First Policy</Button>
        </div>
      ) : (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Version</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Purposes</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data Types</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPolicies.map((policy) => (
                <tr 
                  key={policy.id} 
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => handleRowClick(policy)}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {policy.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    v{policy.version}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex flex-wrap gap-1">
                      {policy.available_purposes.map((purpose) => (
                        <span 
                          key={purpose} 
                          className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
                        >
                          {purpose.replace('_', ' ')}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex flex-wrap gap-1">
                      {policy.available_data_types.map((dataType) => (
                        <span 
                          key={dataType} 
                          className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full"
                        >
                          {dataType.replace('_', ' ')}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(policy.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${policy.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {policy.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PoliciesPage;