'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useWalletStore } from '@/lib/stores/walletStore';
import { contractService } from '@/lib/CONTRACT_SERVICE';
import { CONTRACT_CONFIG } from '@/lib/CONTRACT_CONFIG';
import { toast } from 'sonner';
import { Loader2, CheckCircle, XCircle, Info, Send } from 'lucide-react';

export function ContractInterface() {
  const { isConnected } = useWalletStore();
  const [contractState, setContractState] = useState(contractService.getState());
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState('');
  const [purposeId, setPurposeId] = useState('');
  const [policyId, setPolicyId] = useState('');
  const [consentDataCommitment, setConsentDataCommitment] = useState('');
  const [policyDataCommitment, setPolicyDataCommitment] = useState('');
  const [consentProof, setConsentProof] = useState('');
  const [batchCommitment, setBatchCommitment] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setContractState(contractService.getState());
    }, 2000); // Refresh state every 2 seconds
    return () => clearInterval(interval);
  }, []);

  const executeFunction = async (functionName: string, params: any[]) => {
    setLoading(true);
    try {
      await contractService.callFunction(functionName, params);
      setContractState(contractService.getState()); // Update state after successful call
    } catch (error) {
      console.error(`Error executing ${functionName}:`, error);
      toast.error(error instanceof Error ? error.message : 'Contract execution failed');
    } finally {
      setLoading(false);
    }
  };

  const renderFunctionInput = (func: any) => {
    switch (func.name) {
      case 'record_consent':
        return (
          <>
            <input
              type="text"
              placeholder="User ID (Uint<32>)"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full p-3 border rounded-md bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
            />
            <input
              type="text"
              placeholder="Consent Data Commitment (Bytes<32>)"
              value={consentDataCommitment}
              onChange={(e) => setConsentDataCommitment(e.target.value)}
              className="w-full p-3 border rounded-md bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
            />
            <Button
              onClick={() => executeFunction(func.name, [parseInt(userId), new Uint8Array(Array.from({ length: 32 }, (_, i) => consentDataCommitment.charCodeAt(i) || 0))])}
              disabled={!isConnected || loading || !userId || !consentDataCommitment}
              className="w-full"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
              {func.name}
            </Button>
          </>
        );
      case 'revoke_consent':
        return (
          <>
            <input
              type="text"
              placeholder="User ID (Uint<32>)"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full p-3 border rounded-md bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
            />
            <input
              type="text"
              placeholder="Purpose ID (Uint<32>)"
              value={purposeId}
              onChange={(e) => setPurposeId(e.target.value)}
              className="w-full p-3 border rounded-md bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
            />
            <Button
              onClick={() => executeFunction(func.name, [parseInt(userId), parseInt(purposeId)])}
              disabled={!isConnected || loading || !userId || !purposeId}
              className="w-full bg-destructive hover:bg-destructive/90"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4 mr-2" />}
              {func.name}
            </Button>
          </>
        );
      case 'update_policy':
        return (
          <>
            <input
              type="text"
              placeholder="Policy ID (Uint<32>)"
              value={policyId}
              onChange={(e) => setPolicyId(e.target.value)}
              className="w-full p-3 border rounded-md bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
            />
            <input
              type="text"
              placeholder="Policy Data Commitment (Bytes<32>)"
              value={policyDataCommitment}
              onChange={(e) => setPolicyDataCommitment(e.target.value)}
              className="w-full p-3 border rounded-md bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
            />
            <Button
              onClick={() => executeFunction(func.name, [parseInt(policyId), new Uint8Array(Array.from({ length: 32 }, (_, i) => policyDataCommitment.charCodeAt(i) || 0))])}
              disabled={!isConnected || loading || !policyId || !policyDataCommitment}
              className="w-full bg-secondary hover:bg-secondary/80"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Info className="h-4 w-4 mr-2" />}
              {func.name}
            </Button>
          </>
        );
      case 'verify_consent':
        return (
          <>
            <input
              type="text"
              placeholder="User ID (Uint<32>)"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full p-3 border rounded-md bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
            />
            <input
              type="text"
              placeholder="Purpose ID (Uint<32>)"
              value={purposeId}
              onChange={(e) => setPurposeId(e.target.value)}
              className="w-full p-3 border rounded-md bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
            />
            <input
              type="text"
              placeholder="Consent Proof (Bytes<64>)"
              value={consentProof}
              onChange={(e) => setConsentProof(e.target.value)}
              className="w-full p-3 border rounded-md bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
            />
            <Button
              onClick={() => executeFunction(func.name, [parseInt(userId), parseInt(purposeId), new Uint8Array(Array.from({ length: 64 }, (_, i) => consentProof.charCodeAt(i) || 0))])}
              disabled={!isConnected || loading || !userId || !purposeId || !consentProof}
              className="w-full bg-success hover:bg-success/90"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-2" />}
              {func.name}
            </Button>
          </>
        );
      case 'batch_anchor':
        return (
          <>
            <input
              type="text"
              placeholder="Batch Commitment (Bytes<32>)"
              value={batchCommitment}
              onChange={(e) => setBatchCommitment(e.target.value)}
              className="w-full p-3 border rounded-md bg-background text-foreground focus:ring-2 focus:ring-ring focus:border-transparent"
            />
            <Button
              onClick={() => executeFunction(func.name, [new Uint8Array(Array.from({ length: 32 }, (_, i) => batchCommitment.charCodeAt(i) || 0))])}
              disabled={!isConnected || loading || !batchCommitment}
              className="w-full bg-primary hover:bg-primary/90"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
              {func.name}
            </Button>
          </>
        );
      default:
        return (
          <Button onClick={() => executeFunction(func.name, [])} disabled={!isConnected || loading} className="w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
            {func.name}
          </Button>
        );
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-lg">
        <CardTitle className="text-3xl font-bold flex items-center">
          <Info className="h-8 w-8 mr-3" /> {CONTRACT_CONFIG.name} Contract
        </CardTitle>
        <CardDescription className="text-blue-100 mt-2">
          Interact with the privacy-preserving Consent Manager on Midnight Network.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {!isConnected && (
          <Alert variant="warning">
            <XCircle className="h-4 w-4" />
            <AlertTitle>Wallet Not Connected</AlertTitle>
            <AlertDescription>
              Please connect your Midnight Lace wallet to interact with the contract.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-4 bg-muted rounded-md">
            <span className="text-sm font-medium text-muted-foreground">Nonce:</span>
            <Badge variant="default" className="text-lg px-3 py-1">
              {contractState.nonce}
            </Badge>
          </div>
          <div className="flex items-center justify-between p-4 bg-muted rounded-md">
            <span className="text-sm font-medium text-muted-foreground">Owner ID:</span>
            <Badge variant="default" className="text-lg px-3 py-1">
              {contractState.ownerId}
            </Badge>
          </div>
        </div>

        <h3 className="text-2xl font-semibold mt-8 mb-4 text-center">Contract Functions</h3>
        <div className="space-y-4">
          {Object.entries(CONTRACT_CONFIG.functions).map(([key, func]) => (
            <Card key={key} className="p-4 shadow-sm">
              <CardTitle className="text-xl font-semibold mb-2">{func.name}</CardTitle>
              <CardDescription className="text-muted-foreground mb-4">{func.description}</CardDescription>
              <div className="space-y-3">
                {renderFunctionInput(func)}
              </div>
            </Card>
          ))}
        </div>

        <h3 className="text-2xl font-semibold mt-8 mb-4 text-center">Current Contract State (Mock)</h3>
        <div className="space-y-4">
          <Card className="p-4">
            <CardTitle className="text-lg font-semibold mb-2">Consent Records</CardTitle>
            <pre className="bg-muted p-3 rounded-md text-sm overflow-x-auto">
              {JSON.stringify(contractState.consentRecords, null, 2)}
            </pre>
          </Card>
          <Card className="p-4">
            <CardTitle className="text-lg font-semibold mb-2">Policy Versions</CardTitle>
            <pre className="bg-muted p-3 rounded-md text-sm overflow-x-auto">
              {JSON.stringify(contractState.policyVersions, null, 2)}
            </pre>
          </Card>
          <Card className="p-4">
            <CardTitle className="text-lg font-semibold mb-2">User Consents</CardTitle>
            <pre className="bg-muted p-3 rounded-md text-sm overflow-x-auto">
              {JSON.stringify(contractState.userConsents, null, 2)}
            </pre>
          </Card>
        </div>
      </CardContent>
    </Card>
  );
}
