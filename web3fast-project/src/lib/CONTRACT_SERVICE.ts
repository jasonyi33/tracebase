import { CONTRACT_CONFIG } from "./CONTRACT_CONFIG";
import { useWalletStore } from "@/lib/stores/walletStore";
import { toast } from "sonner";

export class ContractService {
  private mockState = { ...CONTRACT_CONFIG.mockState };

  async callFunction(functionName: string, params: any[] = []): Promise<any> {
    const { walletState } = useWalletStore.getState();

    if (!walletState?.address) {
      toast.error("Wallet not connected");
      throw new Error("Wallet not connected");
    }

    console.log(`Calling ${functionName} with params:`, params);
    await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulate network delay

    // Mock function logic
    switch (functionName) {
      case "record_consent": {
        const [userId, consentDataCommitment] = params;
        if (!this.mockState.consentRecords[userId]) {
          this.mockState.consentRecords[userId] = {};
        }
        this.mockState.consentRecords[userId] = consentDataCommitment;
        this.mockState.nonce++;
        toast.success(`Consent recorded for user ${userId}`);
        return { success: true, newNonce: this.mockState.nonce };
      }
      case "revoke_consent": {
        const [userId, purposeId] = params;
        if (
          this.mockState.userConsents[userId] &&
          this.mockState.userConsents[userId][purposeId] !== undefined
        ) {
          this.mockState.userConsents[userId][purposeId] = false; // Revoke
          this.mockState.nonce++;
          toast.success(
            `Consent revoked for user ${userId}, purpose ${purposeId}`
          );
          return { success: true, newNonce: this.mockState.nonce };
        }
        toast.error("Consent not found or already revoked.");
        throw new Error("Consent not found or already revoked.");
      }
      case "update_policy": {
        const [policyId, policyDataCommitment] = params;
        this.mockState.policyVersions[policyId] = policyDataCommitment;
        this.mockState.nonce++;
        toast.success(`Policy ${policyId} updated`);
        return { success: true, newNonce: this.mockState.nonce };
      }
      case "verify_consent": {
        const [userId, purposeId, consentProof] = params;
        const isConsented =
          this.mockState.userConsents[userId] &&
          this.mockState.userConsents[userId][purposeId] === true;
        if (isConsented) {
          toast.success(`Consent verified for user ${userId}, purpose ${purposeId}`);
        } else {
          toast.error(`Consent NOT verified for user ${userId}, purpose ${purposeId}`);
        }
        this.mockState.nonce++;
        return { success: isConsented, newNonce: this.mockState.nonce };
      }
      case "batch_anchor": {
        const [batchCommitment] = params;
        console.log("Batch anchoring commitment:", batchCommitment);
        this.mockState.nonce++;
        toast.success("Batch anchored successfully");
        return { success: true, newNonce: this.mockState.nonce };
      }
      default:
        toast.error(`Unknown function: ${functionName}`);
        throw new Error(`Unknown function: ${functionName}`);
    }
  }

  getState() {
    return { ...this.mockState };
  }
}

export const contractService = new ContractService();
