/**
 * Network configuration constants for Midnight networks.
 */

export const NETWORKS = {
  testnet: {
    networkId: 'TestNet' as const,
    indexerUrl: 'https://indexer.testnet-02.midnight.network/api/v1/graphql',
    indexerWsUrl: 'wss://indexer.testnet-02.midnight.network/api/v1/graphql/stream',
    nodeUrl: 'https://rpc.testnet-02.midnight.network',
  },
  mainnet: {
    networkId: 'MainNet' as const,
    indexerUrl: '', // TBD
    indexerWsUrl: '', // TBD
    nodeUrl: '', // TBD
  },
} as const;

export type NetworkName = keyof typeof NETWORKS;
