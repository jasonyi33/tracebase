import type { NetworkId, WalletStatus } from './types'

const TESTNET_DEFAULTS = {
  indexerUrl: 'https://indexer.testnet.midnight.network/api/v1/graphql',
  indexerWsUrl: 'wss://indexer.testnet.midnight.network/api/v1/graphql/ws',
  proofServerUrl: 'http://localhost:6300',
  syncTimeout: 120_000,
}

const MAINNET_DEFAULTS = {
  indexerUrl: 'https://indexer.midnight.network/api/v1/graphql',
  indexerWsUrl: 'wss://indexer.midnight.network/api/v1/graphql/ws',
  proofServerUrl: 'http://localhost:6300',
  syncTimeout: 120_000,
}

export class HeadlessWallet {
  private readonly seed: string
  private readonly network: NetworkId
  private readonly indexerUrl: string
  private readonly indexerWsUrl: string
  private readonly proofServerUrl: string
  private readonly syncTimeout: number
  private wallet: any = null
  private connected = false
  private nonceLock: Promise<void> = Promise.resolve()

  constructor(config: {
    seed: string
    network?: NetworkId
    indexerUrl?: string
    indexerWsUrl?: string
    proofServerUrl?: string
    syncTimeout?: number
  }) {
    this.seed = config.seed
    this.network = config.network ?? 'testnet'
    const defaults = this.network === 'mainnet' ? MAINNET_DEFAULTS : TESTNET_DEFAULTS
    this.indexerUrl = config.indexerUrl ?? defaults.indexerUrl
    this.indexerWsUrl = config.indexerWsUrl ?? defaults.indexerWsUrl
    this.proofServerUrl = config.proofServerUrl ?? defaults.proofServerUrl
    this.syncTimeout = config.syncTimeout ?? defaults.syncTimeout
  }

  async connect(): Promise<void> {
    if (this.connected) return

    const { WalletBuilder } = await import('@midnight-ntwrk/wallet')

    const builder = WalletBuilder.build(this.indexerUrl, this.indexerWsUrl, this.proofServerUrl, this.seed)
    this.wallet = await builder

    // Wait for wallet to sync
    await this.waitForSync()
    this.connected = true
  }

  async disconnect(): Promise<void> {
    if (!this.connected) return

    if (this.wallet?.close) {
      await this.wallet.close()
    }
    this.wallet = null
    this.connected = false
  }

  getAddress(): string {
    this.ensureConnected()
    const state = this.wallet.state().value
    if (!state?.address) {
      throw new Error('Wallet address not available')
    }
    return state.address
  }

  getCoinPublicKey(): string {
    this.ensureConnected()
    const state = this.wallet.state().value
    if (!state?.coinPublicKey) {
      throw new Error('Coin public key not available')
    }
    return state.coinPublicKey
  }

  isConnected(): boolean {
    return this.connected
  }

  getStatus(): WalletStatus {
    return {
      connected: this.connected,
      address: this.connected ? this.tryGetAddress() : null,
      network: this.network,
    }
  }

  async withNonceLock<T>(fn: () => Promise<T>): Promise<T> {
    const prev = this.nonceLock
    let resolve!: () => void
    this.nonceLock = new Promise<void>((r) => { resolve = r })
    try {
      await prev
      return await fn()
    } finally {
      resolve()
    }
  }

  createProvider(): {
    coinPublicKey: string
    address: string
    balanceTx: (unbalancedTx: any, newCoins: any) => Promise<any>
    submitTx: (tx: any) => Promise<any>
  } {
    this.ensureConnected()
    const state = this.wallet.state().value
    if (!state?.coinPublicKey) {
      throw new Error('Wallet state not available or not synced')
    }

    return {
      coinPublicKey: state.coinPublicKey,
      get address() {
        const currentState = this.wallet?.state().value
        if (!currentState?.address) {
          throw new Error('Wallet address not available')
        }
        return currentState.address
      },
      balanceTx: async (unbalancedTx: any, newCoins: any) => {
        return this.wallet.balanceAndProve(unbalancedTx, newCoins)
      },
      submitTx: async (tx: any) => {
        return this.wallet.submitTx(tx)
      },
    }
  }

  private ensureConnected(): void {
    if (!this.connected || !this.wallet) {
      throw new Error('Wallet not connected. Call connect() first.')
    }
  }

  private tryGetAddress(): string | null {
    try {
      return this.getAddress()
    } catch {
      return null
    }
  }

  private async waitForSync(): Promise<void> {
    const start = Date.now()
    while (Date.now() - start < this.syncTimeout) {
      const state = this.wallet?.state?.()?.value
      if (state?.address) return
      await new Promise((r) => setTimeout(r, 500))
    }
    throw new Error(`Wallet did not sync within ${this.syncTimeout}ms`)
  }
}
