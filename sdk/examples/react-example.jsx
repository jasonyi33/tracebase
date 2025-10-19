import React, { useState, useEffect } from 'react';
import { TracebaseClient, ConsentModal } from '@tracebase/sdk';

/**
 * TracebaseProvider - Context provider for Tracebase SDK
 * 
 * This component initializes the Tracebase SDK and provides
 * access to it through React Context.
 */
export const TracebaseContext = React.createContext(null);

export const TracebaseProvider = ({ 
  apiKey, 
  baseUrl = 'https://api.tracebase.io/v1',
  offlineQueue = true,
  children 
}) => {
  const [client, setClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const initializeClient = async () => {
      try {
        // Initialize the Tracebase client
        const tracebaseClient = new TracebaseClient({
          apiKey,
          baseUrl,
          offlineQueue,
        });

        setClient(tracebaseClient);
        setIsLoading(false);
      } catch (err) {
        setError(err);
        setIsLoading(false);
        console.error('Error initializing Tracebase SDK:', err);
      }
    };

    initializeClient();
  }, [apiKey, baseUrl, offlineQueue]);

  return (
    <TracebaseContext.Provider value={{ client, isLoading, error }}>
      {children}
    </TracebaseContext.Provider>
  );
};

/**
 * useTracebase - Hook to access Tracebase SDK client
 * 
 * This hook provides access to the Tracebase client instance
 * and related state from any component in the tree.
 */
export const useTracebase = () => {
  const context = React.useContext(TracebaseContext);
  
  if (!context) {
    throw new Error('useTracebase must be used within a TracebaseProvider');
  }
  
  return context;
};

/**
 * ConsentButton - Component to display a button that shows the consent modal
 * 
 * This component handles showing the consent modal and recording
 * the user's consent preferences.
 */
export const ConsentButton = ({ 
  userId, 
  policyId,
  buttonText = 'Manage Data Preferences',
  onSuccess,
  onError,
  onCancel,
  modalOptions = {},
  buttonClassName = '',
}) => {
  const { client, isLoading, error: clientError } = useTracebase();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [consentRecord, setConsentRecord] = useState(null);
  const [error, setError] = useState(null);

  const handleShowModal = async () => {
    if (!client) return;

    try {
      setIsModalOpen(true);
      
      // Create the modal with options
      const modal = new ConsentModal(modalOptions);
      
      // Show the modal and get user selections
      const userSelection = await modal.show();
      
      if (userSelection) {
        // User provided consent - record it
        const consent = await client.recordConsent({
          user_id: userId,
          policy_id: policyId,
          purposes: userSelection.purposes,
          data_types: userSelection.dataTypes,
          retention_period: userSelection.retentionPeriod
        });
        
        setConsentRecord(consent);
        onSuccess && onSuccess(consent);
      } else {
        // User cancelled
        onCancel && onCancel();
      }
    } catch (err) {
      setError(err);
      onError && onError(err);
    } finally {
      setIsModalOpen(false);
    }
  };

  if (isLoading) {
    return <button disabled className={buttonClassName}>Loading...</button>;
  }

  if (clientError) {
    return <button disabled className={buttonClassName}>SDK Error</button>;
  }

  return (
    <button 
      onClick={handleShowModal} 
      disabled={isModalOpen}
      className={buttonClassName}
    >
      {isModalOpen ? 'Opening...' : buttonText}
    </button>
  );
};

/**
 * ConsentStatus - Component to display the status of a user's consent
 * 
 * This component fetches and displays the user's current consent status.
 */
export const ConsentStatus = ({
  userId,
  className = '',
  loadingComponent = <p>Loading consent status...</p>,
  errorComponent = (error) => <p>Error: {error.message}</p>,
  emptyComponent = <p>No consent records found</p>,
  renderConsents = (consents) => (
    <ul>
      {consents.map(consent => (
        <li key={consent.consent_id}>
          <strong>Consent ID:</strong> {consent.consent_id}<br />
          <strong>Status:</strong> {consent.status}<br />
          <strong>Purposes:</strong> {consent.purposes.join(', ')}<br />
          <strong>Data Types:</strong> {consent.data_types.join(', ')}<br />
          <strong>Created:</strong> {new Date(consent.created_at).toLocaleString()}<br />
          <strong>Revoked:</strong> {consent.revoked ? 'Yes' : 'No'}
        </li>
      ))}
    </ul>
  )
}) => {
  const { client, isLoading: clientLoading } = useTracebase();
  const [consents, setConsents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchConsents = async () => {
      if (!client || !userId) return;
      
      try {
        setIsLoading(true);
        const userConsents = await client.getUserConsents(userId);
        setConsents(userConsents);
      } catch (err) {
        setError(err);
      } finally {
        setIsLoading(false);
      }
    };

    if (client) {
      fetchConsents();
    }
  }, [client, userId]);

  if (clientLoading || isLoading) {
    return <div className={className}>{loadingComponent}</div>;
  }

  if (error) {
    return <div className={className}>{errorComponent(error)}</div>;
  }

  if (consents.length === 0) {
    return <div className={className}>{emptyComponent}</div>;
  }

  return <div className={className}>{renderConsents(consents)}</div>;
};

/**
 * ConsentVerification - Component to verify a consent record
 * 
 * This component verifies a consent record on the blockchain.
 */
export const ConsentVerification = ({
  consentId,
  verificationMethod = 'merkle_proof',
  autoVerify = true,
  className = '',
  buttonText = 'Verify Consent',
  loadingComponent = <p>Verifying...</p>,
  errorComponent = (error) => <p>Verification error: {error.message}</p>,
  successComponent = (verification) => (
    <div>
      <p>✅ Consent verified on blockchain!</p>
      <p><strong>Verified at:</strong> {new Date(verification.verified_at).toLocaleString()}</p>
      <p><strong>Method:</strong> {verification.verification_method}</p>
      {verification.blockchain_tx_id && (
        <p><strong>Transaction ID:</strong> {verification.blockchain_tx_id}</p>
      )}
    </div>
  ),
  failureComponent = () => <p>❌ Consent verification failed</p>
}) => {
  const { client } = useTracebase();
  const [verification, setVerification] = useState(null);
  const [isLoading, setIsLoading] = useState(autoVerify);
  const [error, setError] = useState(null);

  const handleVerify = async () => {
    if (!client || !consentId) return;
    
    try {
      setIsLoading(true);
      const result = await client.verifyConsent({
        consent_id: consentId,
        verification_method: verificationMethod
      });
      setVerification(result);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (autoVerify && client && consentId) {
      handleVerify();
    }
  }, [autoVerify, client, consentId]);

  if (isLoading) {
    return <div className={className}>{loadingComponent}</div>;
  }

  if (error) {
    return <div className={className}>{errorComponent(error)}</div>;
  }

  if (!verification) {
    return (
      <button className={className} onClick={handleVerify}>
        {buttonText}
      </button>
    );
  }

  return (
    <div className={className}>
      {verification.verification_result 
        ? successComponent(verification) 
        : failureComponent(verification)
      }
    </div>
  );
};

/**
 * Example usage of all components in an app
 */
const TracebaseExampleApp = () => {
  const userId = 'user-123';
  const policyId = '550e8400-e29b-41d4-a716-446655440000';
  const [consentId, setConsentId] = useState(null);
  
  const handleConsentSuccess = (consent) => {
    console.log('Consent recorded successfully:', consent);
    setConsentId(consent.consent_id);
  };
  
  return (
    <TracebaseProvider apiKey="your_api_key_here">
      <div className="app">
        <h1>Tracebase React Example</h1>
        
        <section>
          <h2>Consent Button</h2>
          <ConsentButton 
            userId={userId} 
            policyId={policyId}
            buttonText="Manage AI Training Preferences" 
            onSuccess={handleConsentSuccess}
            modalOptions={{
              title: 'AI Training Preferences',
              description: 'Choose how we can use your data to improve our AI models.',
              theme: 'light',
              purposes: [
                { id: 'ml_training', label: 'Machine Learning Training' },
                { id: 'analytics', label: 'Analytics' }
              ],
              dataTypes: [
                { id: 'chat_messages', label: 'Chat Messages' },
                { id: 'user_profile', label: 'User Profile' }
              ],
              retentionPeriods: [
                { id: '30_days', label: '30 Days' },
                { id: '1_year', label: '1 Year' }
              ]
            }}
          />
        </section>
        
        <section>
          <h2>Consent Status</h2>
          <ConsentStatus userId={userId} />
        </section>
        
        {consentId && (
          <section>
            <h2>Verification</h2>
            <ConsentVerification consentId={consentId} />
          </section>
        )}
      </div>
    </TracebaseProvider>
  );
};

export default TracebaseExampleApp;