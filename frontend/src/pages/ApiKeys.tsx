import { useState } from 'react';
import { useApiKeys } from '../hooks/useApiKeys';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import type { ApiKey } from '../types';

const ApiKeysPage: React.FC = () => {
  const { 
    apiKeys, 
    isLoading,
    error,
    createApiKey,
    revokeApiKey,
    getLiveApiKeys,
    getTestApiKeys
  } = useApiKeys();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [showSecretKey, setShowSecretKey] = useState<Record<string, boolean>>({});
  const [selectedKey, setSelectedKey] = useState<ApiKey | null>(null);
  const [newKeyForm, setNewKeyForm] = useState({
    name: '',
    type: 'publishable',
    environment: 'test'
  });

  const liveApiKeys = getLiveApiKeys();
  const testApiKeys = getTestApiKeys();

  const handleCreateKey = async () => {
    try {
      await createApiKey.mutateAsync({
        name: newKeyForm.name,
        type: newKeyForm.type,
        environment: newKeyForm.environment
      });
      setShowCreateModal(false);
      setNewKeyForm({
        name: '',
        type: 'publishable',
        environment: 'test'
      });
    } catch (err) {
      console.error('Failed to create API key', err);
    }
  };

  const handleRevokeKey = async () => {
    if (!selectedKey) return;
    
    try {
      await revokeApiKey.mutateAsync(selectedKey.id);
      setShowRevokeModal(false);
      setSelectedKey(null);
    } catch (err) {
      console.error('Failed to revoke API key', err);
    }
  };

  const toggleShowSecretKey = (keyId: string) => {
    setShowSecretKey(prev => ({
      ...prev,
      [keyId]: !prev[keyId]
    }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
      .then(() => {
        alert('API Key copied to clipboard');
      })
      .catch(err => {
        console.error('Could not copy text: ', err);
      });
  };

  if (isLoading) {
    return <div className="flex justify-center items-center h-full">Loading API keys...</div>;
  }

  if (error) {
    return <div className="text-red-500 p-4">Error loading API keys: {error.toString()}</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">API Keys</h1>
        <Button onClick={() => setShowCreateModal(true)}>Create New API Key</Button>
      </div>
      
      {/* Live API Keys */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Live API Keys</h2>
        {liveApiKeys.length === 0 ? (
          <div className="bg-gray-50 p-4 rounded-lg text-gray-500">
            No live API keys found. Create one to get started.
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Key</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {liveApiKeys.map((key) => (
                  <tr key={key.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{key.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        {key.type === 'secret' ? (
                          <>
                            <span>{showSecretKey[key.id] ? `${key.key_prefix}...` : '••••••••••••••••'}</span>
                            <button
                              onClick={() => toggleShowSecretKey(key.id)}
                              className="text-blue-600 hover:text-blue-800"
                            >
                              {showSecretKey[key.id] ? 'Hide' : 'Reveal'}
                            </button>
                          </>
                        ) : (
                          <span>{key.key_prefix}...</span>
                        )}
                        <button
                          onClick={() => copyToClipboard(`${key.key_prefix}...`)} 
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Copy
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${key.type === 'publishable' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                        {key.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(key.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${key.revoked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                        {key.revoked ? 'Revoked' : 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {!key.revoked && (
                        <button
                          onClick={() => {
                            setSelectedKey(key);
                            setShowRevokeModal(true);
                          }}
                          className="text-red-600 hover:text-red-900"
                        >
                          Revoke
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      {/* Test API Keys */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Test API Keys</h2>
        {testApiKeys.length === 0 ? (
          <div className="bg-gray-50 p-4 rounded-lg text-gray-500">
            No test API keys found. Create one to get started.
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Key</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {testApiKeys.map((key) => (
                  <tr key={key.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{key.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        {key.type === 'secret' ? (
                          <>
                            <span>{showSecretKey[key.id] ? `${key.key_prefix}...` : '••••••••••••••••'}</span>
                            <button
                              onClick={() => toggleShowSecretKey(key.id)}
                              className="text-blue-600 hover:text-blue-800"
                            >
                              {showSecretKey[key.id] ? 'Hide' : 'Reveal'}
                            </button>
                          </>
                        ) : (
                          <span>{key.key_prefix}...</span>
                        )}
                        <button
                          onClick={() => copyToClipboard(`${key.key_prefix}...`)} 
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Copy
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${key.type === 'publishable' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                        {key.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(key.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${key.revoked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                        {key.revoked ? 'Revoked' : 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {!key.revoked && (
                        <button
                          onClick={() => {
                            setSelectedKey(key);
                            setShowRevokeModal(true);
                          }}
                          className="text-red-600 hover:text-red-900"
                        >
                          Revoke
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      {/* Create API Key Modal */}
      <Modal 
        isOpen={showCreateModal} 
        onClose={() => setShowCreateModal(false)}
        title="Create New API Key"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleCreateKey(); }} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              id="name"
              value={newKeyForm.name}
              onChange={(e) => setNewKeyForm({ ...newKeyForm, name: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
              placeholder="Production API Key"
              required
            />
          </div>
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700">Type</label>
            <select
              id="type"
              value={newKeyForm.type}
              onChange={(e) => setNewKeyForm({ ...newKeyForm, type: e.target.value as 'publishable' | 'secret' })}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
              required
            >
              <option value="publishable">Publishable</option>
              <option value="secret">Secret</option>
            </select>
          </div>
          <div>
            <label htmlFor="environment" className="block text-sm font-medium text-gray-700">Environment</label>
            <select
              id="environment"
              value={newKeyForm.environment}
              onChange={(e) => setNewKeyForm({ ...newKeyForm, environment: e.target.value as 'test' | 'live' })}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
              required
            >
              <option value="test">Test</option>
              <option value="live">Live</option>
            </select>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button 
              type="submit" 
              disabled={createApiKey.isPending || !newKeyForm.name}
            >
              {createApiKey.isPending ? 'Creating...' : 'Create API Key'}
            </Button>
          </div>
        </form>
      </Modal>
      
      {/* Revoke API Key Modal */}
      <Modal
        isOpen={showRevokeModal}
        onClose={() => {
          setShowRevokeModal(false);
          setSelectedKey(null);
        }}
        title="Revoke API Key"
      >
        <div className="space-y-4">
          <p>Are you sure you want to revoke the API key "{selectedKey?.name}"?</p>
          <p className="text-red-600">This action cannot be undone. Once revoked, this key can no longer be used for API requests.</p>
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => {
                setShowRevokeModal(false);
                setSelectedKey(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleRevokeKey}
              disabled={revokeApiKey.isPending}
            >
              {revokeApiKey.isPending ? 'Revoking...' : 'Revoke API Key'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ApiKeysPage;