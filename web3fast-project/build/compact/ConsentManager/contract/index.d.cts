import type * as __compactRuntime from '@midnight-ntwrk/compact-runtime';

export type Witnesses<T> = {
}

export type ImpureCircuits<T> = {
  record_consent(context: __compactRuntime.CircuitContext<T>,
                 user_id_0: bigint,
                 consent_data_commitment_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
  revoke_consent(context: __compactRuntime.CircuitContext<T>,
                 user_id_0: bigint,
                 purpose_id_0: bigint): __compactRuntime.CircuitResults<T, []>;
  update_policy(context: __compactRuntime.CircuitContext<T>,
                policy_id_0: bigint,
                policy_data_commitment_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
  verify_consent(context: __compactRuntime.CircuitContext<T>,
                 user_id_0: bigint,
                 purpose_id_0: bigint,
                 consent_proof_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
  batch_anchor(context: __compactRuntime.CircuitContext<T>,
               batch_commitment_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
}

export type PureCircuits = {
}

export type Circuits<T> = {
  record_consent(context: __compactRuntime.CircuitContext<T>,
                 user_id_0: bigint,
                 consent_data_commitment_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
  revoke_consent(context: __compactRuntime.CircuitContext<T>,
                 user_id_0: bigint,
                 purpose_id_0: bigint): __compactRuntime.CircuitResults<T, []>;
  update_policy(context: __compactRuntime.CircuitContext<T>,
                policy_id_0: bigint,
                policy_data_commitment_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
  verify_consent(context: __compactRuntime.CircuitContext<T>,
                 user_id_0: bigint,
                 purpose_id_0: bigint,
                 consent_proof_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
  batch_anchor(context: __compactRuntime.CircuitContext<T>,
               batch_commitment_0: Uint8Array): __compactRuntime.CircuitResults<T, []>;
}

export type Ledger = {
  readonly nonce: bigint;
  readonly owner_id: bigint;
  consent_records: {
    isEmpty(): boolean;
    size(): bigint;
    member(key_0: bigint): boolean;
    lookup(key_0: bigint): Uint8Array;
    [Symbol.iterator](): Iterator<[bigint, Uint8Array]>
  };
  policy_versions: {
    isEmpty(): boolean;
    size(): bigint;
    member(key_0: bigint): boolean;
    lookup(key_0: bigint): Uint8Array;
    [Symbol.iterator](): Iterator<[bigint, Uint8Array]>
  };
  user_consents: {
    isEmpty(): boolean;
    size(): bigint;
    member(key_0: bigint): boolean;
    lookup(key_0: bigint): {
      isEmpty(): boolean;
      size(): bigint;
      member(key_1: bigint): boolean;
      lookup(key_1: bigint): boolean;
      [Symbol.iterator](): Iterator<[bigint, boolean]>
    }
  };
}

export type ContractReferenceLocations = any;

export declare const contractReferenceLocations : ContractReferenceLocations;

export declare class Contract<T, W extends Witnesses<T> = Witnesses<T>> {
  witnesses: W;
  circuits: Circuits<T>;
  impureCircuits: ImpureCircuits<T>;
  constructor(witnesses: W);
  initialState(context: __compactRuntime.ConstructorContext<T>, owner_0: bigint): __compactRuntime.ConstructorResult<T>;
}

export declare function ledger(state: __compactRuntime.StateValue): Ledger;
export declare const pureCircuits: PureCircuits;
