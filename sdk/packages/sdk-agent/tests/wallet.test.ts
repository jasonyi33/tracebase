import { HeadlessWallet } from '../src/wallet'

const mockState = {
  address: 'midnight1testaddr',
  coinPublicKey: 'coinpub123',
}

const mockWallet = {
  state: jest.fn().mockReturnValue({ value: mockState }),
  close: jest.fn().mockResolvedValue(undefined),
  balanceAndProve: jest.fn().mockResolvedValue({ txHash: 'balanced-tx' }),
  submitTx: jest.fn().mockResolvedValue({ txHash: 'submitted-tx' }),
}

jest.mock('@midnight-ntwrk/wallet', () => ({
  WalletBuilder: {
    build: jest.fn().mockResolvedValue(mockWallet),
  },
}))

describe('HeadlessWallet', () => {
  let wallet: HeadlessWallet

  beforeEach(() => {
    jest.clearAllMocks()
    wallet = new HeadlessWallet({
      seed: 'a'.repeat(64),
      network: 'testnet',
    })
  })

  describe('before connect', () => {
    it('isConnected returns false', () => {
      expect(wallet.isConnected()).toBe(false)
    })

    it('getAddress throws', () => {
      expect(() => wallet.getAddress()).toThrow('Wallet not connected')
    })

    it('getCoinPublicKey throws', () => {
      expect(() => wallet.getCoinPublicKey()).toThrow('Wallet not connected')
    })

    it('createProvider throws', () => {
      expect(() => wallet.createProvider()).toThrow('Wallet not connected')
    })

    it('getStatus shows disconnected', () => {
      const status = wallet.getStatus()
      expect(status.connected).toBe(false)
      expect(status.address).toBeNull()
      expect(status.network).toBe('testnet')
    })
  })

  describe('connect/disconnect lifecycle', () => {
    it('connects successfully', async () => {
      await wallet.connect()
      expect(wallet.isConnected()).toBe(true)
    })

    it('getAddress returns address after connect', async () => {
      await wallet.connect()
      expect(wallet.getAddress()).toBe('midnight1testaddr')
    })

    it('getCoinPublicKey returns key after connect', async () => {
      await wallet.connect()
      expect(wallet.getCoinPublicKey()).toBe('coinpub123')
    })

    it('disconnect cleans up', async () => {
      await wallet.connect()
      await wallet.disconnect()
      expect(wallet.isConnected()).toBe(false)
      expect(mockWallet.close).toHaveBeenCalled()
    })

    it('connect is idempotent', async () => {
      await wallet.connect()
      await wallet.connect()
      const { WalletBuilder } = await import('@midnight-ntwrk/wallet')
      expect(WalletBuilder.build).toHaveBeenCalledTimes(1)
    })

    it('getStatus after connect', async () => {
      await wallet.connect()
      const status = wallet.getStatus()
      expect(status.connected).toBe(true)
      expect(status.address).toBe('midnight1testaddr')
    })
  })

  describe('nonce lock serialization', () => {
    it('serializes concurrent calls', async () => {
      await wallet.connect()
      const order: number[] = []

      const p1 = wallet.withNonceLock(async () => {
        await new Promise((r) => setTimeout(r, 50))
        order.push(1)
        return 'first'
      })

      const p2 = wallet.withNonceLock(async () => {
        order.push(2)
        return 'second'
      })

      const p3 = wallet.withNonceLock(async () => {
        order.push(3)
        return 'third'
      })

      const results = await Promise.all([p1, p2, p3])
      expect(order).toEqual([1, 2, 3])
      expect(results).toEqual(['first', 'second', 'third'])
    })
  })
})
