import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useConsents } from '../hooks/useConsents';
import Button from '../components/common/Button';
import { ConsentStatus } from '../types';

const ConsentDetail: React.FC = () => {
  const { consentId } = useParams<{ consentId: string }>();
  const navigate = useNavigate();
  const [showConfirmRevoke, setShowConfirmRevoke] = useState(false);
  const [revocationReason, setRevocationReason] = useState('');
  
  const { getConsent, revokeConsent } = useConsents();
  const { 
    data: consent, 
    isLoading, 
    error 
  } = getConsent(consentId || '');
  
  const { mutate: revokeMutate, isPending: isRevoking } = revokeConsent;
  
  // Handle form submission for revocation
  const handleRevoke = () => {
    if (!consentId || !revocationReason) return;
    
    revokeMutate({
      consentId,
      data: {
        reason: revocationReason
      }
    }, {
      onSuccess: () => {
        setShowConfirmRevoke(false);
      }
    });
  };
  
  // Redirect if consent doesn't exist
  useEffect(() => {
    if (!isLoading && !consent) {
      navigate('/dashboard/consents');
    }
  }, [consent, isLoading, navigate]);
  
  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case ConsentStatus.ANCHORED:
        return 'bg-green-100 text-green-800';
      case ConsentStatus.PENDING_ANCHOR:
        return 'bg-yellow-100 text-yellow-800';
      case ConsentStatus.REVOKED:
        return 'bg-red-100 text-red-800';
      case ConsentStatus.EXPIRED:
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  if (isLoading) {
    return <div className="flex justify-center items-center h-full">Loading consent details...</div>;
  }

  if (error || !consent) {
    return (
      <div className="p-6">
        <div className="text-red-500 mb-4">Error loading consent: {error?.toString() || 'Consent not found'}</div>
        <Button onClick={() => navigate('/dashboard/consents')}>Back to Consents</Button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold flex items-center">
          Consent Record
          <span className={`ml-4 px-2 py-1 text-sm rounded-full ${getStatusColor(consent.status)}`}>
            {consent.status.replace('_', ' ')}
          </span>
        </h1>
        
        <div className="flex gap-4">
          {consent.status !== ConsentStatus.REVOKED && (
            <Button 
              variant="danger"
              onClick={() => setShowConfirmRevoke(true)}
            >
              Revoke Consent
            </Button>
          )}
          <Button 
            variant="secondary"
            onClick={() => navigate('/dashboard/consents')}
          >
            Back
          </Button>
        </div>
      </div>
      
      <div className="bg-white shadow rounded-lg overflow-hidden mb-6">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Consent Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-500">Consent ID</p>
              <p className="mt-1">{consent.consent_id}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">User ID</p>
              <p className="mt-1">{consent.user_id}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">User ID Hash</p>
              <p className="mt-1 font-mono text-sm">{consent.user_id_hash}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Created At</p>
              <p className="mt-1">{new Date(consent.created_at).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Policy ID</p>
              <p className="mt-1">{consent.policy_id}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Policy Version</p>
              <p className="mt-1">v{consent.policy_version}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Retention Period</p>
              <p className="mt-1">{consent.retention_period?.replace('_', ' ') || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Expires At</p>
              <p className="mt-1">
                {consent.expires_at ? new Date(consent.expires_at).toLocaleString() : 'No expiration'}
              </p>
            </div>
          </div>
        </div>
        
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Consent Scopes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">Purposes</p>
              <div className="flex flex-wrap gap-2">
                {consent.purposes.map((purpose) => (
                  <span 
                    key={purpose} 
                    className="px-2 py-1 text-sm bg-blue-100 text-blue-800 rounded-full"
                  >
                    {purpose.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">Data Types</p>
              <div className="flex flex-wrap gap-2">
                {consent.data_types.map((dataType) => (
                  <span 
                    key={dataType} 
                    className="px-2 py-1 text-sm bg-green-100 text-green-800 rounded-full"
                  >
                    {dataType.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Blockchain Verification</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-500">Status</p>
              <p className="mt-1 flex items-center">
                <span className={`mr-2 px-2 py-1 text-xs rounded-full ${getStatusColor(consent.status)}`}>
                  {consent.status.replace('_', ' ')}
                </span>
                {consent.status === ConsentStatus.ANCHORED ? 'Verified on blockchain' : 'Not yet anchored'}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Proof Hash</p>
              <p className="mt-1 font-mono text-sm">{consent.proof_hash}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Blockchain Transaction ID</p>
              <p className="mt-1">
                {consent.blockchain_tx_id ? (
                  <a 
                    href={`https://explorer.midnight.network/tx/${consent.blockchain_tx_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline font-mono text-sm"
                  >
                    {consent.blockchain_tx_id}
                  </a>
                ) : (
                  <span className="text-gray-400">Not anchored yet</span>
                )}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Anchored At</p>
              <p className="mt-1">
                {consent.anchored_at ? (
                  new Date(consent.anchored_at).toLocaleString()
                ) : (
                  <span className="text-gray-400">Not anchored yet</span>
                )}
              </p>
            </div>
          </div>
        </div>
        
        {consent.revoked && (
          <div className="p-6 bg-red-50">
            <h2 className="text-lg font-semibold mb-4 text-red-800">Revocation Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-medium text-red-700">Revoked At</p>
                <p className="mt-1 text-red-900">
                  {consent.revoked_at ? new Date(consent.revoked_at).toLocaleString() : 'Unknown'}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-red-700">Revocation Reason</p>
                <p className="mt-1 text-red-900">
                  {consent.revocation_reason || 'No reason provided'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Public verification link */}
      <div className="bg-white shadow rounded-lg overflow-hidden p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Public Verification</h2>
        <p className="text-sm text-gray-600 mb-4">
          Share this link for public verification of this consent record:
        </p>
        <div className="flex items-center">
          <input
            type="text"
            readOnly
            value={`${window.location.origin}/verify/${consent.consent_id}`}
            className="flex-1 p-2 border border-gray-300 rounded-l-md bg-gray-50"
          />
          <button 
            onClick={() => navigator.clipboard.writeText(`${window.location.origin}/verify/${consent.consent_id}`)}
            className="bg-blue-600 text-white p-2 rounded-r-md hover:bg-blue-700 focus:outline-none"
          >
            Copy
          </button>
        </div>
      </div>
      
      {/* Merkle proof information if available */}
      {consent.merkle_path && consent.merkle_path.length > 0 && (
        <div className="bg-white shadow rounded-lg overflow-hidden p-6">
          <h2 className="text-lg font-semibold mb-4">Merkle Proof</h2>
          <p className="text-sm text-gray-600 mb-4">
            This consent was anchored as part of a batch using Merkle tree technology.
          </p>
          <div className="overflow-x-auto">
            <div className="font-mono text-sm bg-gray-50 p-4 rounded max-h-40 overflow-y-auto">
              {JSON.stringify(consent.merkle_path, null, 2)}
            </div>
          </div>
        </div>
      )}
      
      {/* Revocation confirmation modal */}
      {showConfirmRevoke && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Confirm Revocation</h2>
            <p className="text-gray-600 mb-4">
              Revoking consent will permanently mark this record as revoked and can't be undone. 
              The revocation will be anchored to the blockchain.
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Revocation Reason
              </label>
              <select
                value={revocationReason}
                onChange={(e) => setRevocationReason(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded"
                required
              >
                <option value="">Select a reason</option>
                <option value="user_request">User Request</option>
                <option value="compliance">Compliance Requirements</option>
                <option value="data_error">Data Error</option>
                <option value="business_decision">Business Decision</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <Button
                variant="secondary"
                onClick={() => setShowConfirmRevoke(false)}
                disabled={isRevoking}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleRevoke}
                disabled={isRevoking || !revocationReason}
              >
                {isRevoking ? 'Revoking...' : 'Confirm Revocation'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsentDetail;