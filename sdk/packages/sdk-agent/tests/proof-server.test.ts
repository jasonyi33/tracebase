import { ProofServer } from '../src/proof-server'

// Mock dockerode
const mockStop = jest.fn().mockResolvedValue(undefined)
const mockStart = jest.fn().mockResolvedValue(undefined)
const mockRemove = jest.fn().mockResolvedValue(undefined)
const mockInspectContainer = jest.fn()
const mockGetContainer = jest.fn().mockReturnValue({
  stop: mockStop,
  start: mockStart,
  remove: mockRemove,
  inspect: mockInspectContainer,
})
const mockCreateContainer = jest.fn().mockResolvedValue({
  id: 'container-123',
  start: mockStart,
})
const mockListContainers = jest.fn().mockResolvedValue([])
const mockPing = jest.fn().mockResolvedValue('OK')
const mockImageInspect = jest.fn().mockResolvedValue({})
const mockGetImage = jest.fn().mockReturnValue({ inspect: mockImageInspect })
const mockPull = jest.fn()

jest.mock('dockerode', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation(() => ({
      getContainer: mockGetContainer,
      createContainer: mockCreateContainer,
      listContainers: mockListContainers,
      ping: mockPing,
      getImage: mockGetImage,
      pull: mockPull,
      modem: {
        followProgress: (_stream: any, cb: any) => cb(null),
      },
    })),
  }
})

// Mock http.get for health checks
let healthCheckResponse = 200
jest.mock('node:http', () => ({
  get: jest.fn((_url: string, _opts: any, cb: any) => {
    if (typeof _opts === 'function') {
      cb = _opts
    }
    cb({ statusCode: healthCheckResponse })
    return {
      on: jest.fn().mockReturnThis(),
      destroy: jest.fn(),
    }
  }),
}))

describe('ProofServer', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    healthCheckResponse = 200
  })

  describe('defaults', () => {
    it('creates with docker mode and port 6300', () => {
      const server = new ProofServer()
      const status = server.getStatus()
      expect(status.mode).toBe('docker')
      expect(status.running).toBe(false)
      expect(status.url).toBeNull()
    })
  })

  describe('docker mode', () => {
    it('starts and returns URL', async () => {
      const server = new ProofServer({ mode: 'docker', port: 6300 })
      await server.start()
      expect(server.getStatus().running).toBe(true)
      expect(server.getUrl()).toBe('http://localhost:6300')
    })

    it('stops container', async () => {
      const server = new ProofServer({ mode: 'docker' })
      await server.start()
      await server.stop()
      expect(server.getStatus().running).toBe(false)
    })

    it('reuses running container', async () => {
      mockListContainers.mockResolvedValueOnce([
        { Id: 'existing-id', Names: ['/tracebase-proof-server'] },
      ])
      mockInspectContainer.mockResolvedValueOnce({ State: { Running: true } })

      const server = new ProofServer({ mode: 'docker' })
      await server.start()
      expect(mockCreateContainer).not.toHaveBeenCalled()
      expect(server.getStatus().running).toBe(true)
    })

    it('removes stopped container and creates new one', async () => {
      mockListContainers.mockResolvedValueOnce([
        { Id: 'existing-id', Names: ['/tracebase-proof-server'] },
      ])
      mockInspectContainer.mockResolvedValueOnce({ State: { Running: false } })

      const server = new ProofServer({ mode: 'docker' })
      await server.start()
      expect(mockRemove).toHaveBeenCalledWith({ force: true })
      expect(mockCreateContainer).toHaveBeenCalled()
    })

    it('is idempotent on double start', async () => {
      const server = new ProofServer({ mode: 'docker' })
      await server.start()
      await server.start()
      expect(mockCreateContainer).toHaveBeenCalledTimes(1)
    })
  })

  describe('health check', () => {
    it('returns true when healthy', async () => {
      const server = new ProofServer({ mode: 'docker' })
      await server.start()
      expect(await server.healthCheck()).toBe(true)
    })

    it('returns false when URL is null (not started)', async () => {
      const server = new ProofServer({ mode: 'docker' })
      expect(await server.healthCheck()).toBe(false)
    })
  })

  describe('waitForReady timeout', () => {
    it('throws on timeout', async () => {
      healthCheckResponse = 500
      const server = new ProofServer({ mode: 'docker', startTimeout: 100 })
      // Start needs health check to pass, so mock initial start differently
      mockListContainers.mockResolvedValue([
        { Id: 'id', Names: ['/tracebase-proof-server'] },
      ])
      mockInspectContainer.mockResolvedValue({ State: { Running: true } })
      // Force running=true then test waitForReady directly
      await server.start()
      healthCheckResponse = 500
      await expect(server.waitForReady()).rejects.toThrow('did not become ready')
    })
  })

  describe('external mode', () => {
    it('validates external URL is reachable', async () => {
      const server = new ProofServer({
        mode: 'external',
        externalUrl: 'http://remote:6300',
      })
      await server.start()
      expect(server.getUrl()).toBe('http://remote:6300')
      expect(server.getStatus().running).toBe(true)
    })

    it('stop is safe in external mode', async () => {
      const server = new ProofServer({
        mode: 'external',
        externalUrl: 'http://remote:6300',
      })
      await server.start()
      await server.stop()
      expect(server.getStatus().running).toBe(false)
    })

    it('throws if externalUrl missing', async () => {
      const server = new ProofServer({ mode: 'external' })
      await expect(server.start()).rejects.toThrow('externalUrl is required')
    })

    it('throws if external server not reachable', async () => {
      healthCheckResponse = 500
      const server = new ProofServer({
        mode: 'external',
        externalUrl: 'http://remote:6300',
      })
      await expect(server.start()).rejects.toThrow('not reachable')
    })
  })

  describe('isDockerAvailable', () => {
    it('returns true when Docker is running', async () => {
      expect(await ProofServer.isDockerAvailable()).toBe(true)
    })

    it('returns false when Docker ping fails', async () => {
      mockPing.mockRejectedValueOnce(new Error('not running'))
      expect(await ProofServer.isDockerAvailable()).toBe(false)
    })
  })
})
