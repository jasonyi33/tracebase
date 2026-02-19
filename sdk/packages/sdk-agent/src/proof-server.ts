import type { ProofServerConfig, ProofServerMode, ProofServerStatus } from './types'

const DEFAULT_PORT = 6300
const DEFAULT_HOST = 'localhost'
const DEFAULT_IMAGE = 'midnightnetwork/proof-server'
const DEFAULT_TAG = 'latest'
const DEFAULT_START_TIMEOUT = 60_000
const DEFAULT_HEALTH_TIMEOUT = 5_000
const CONTAINER_NAME = 'tracebase-proof-server'

export class ProofServer {
  private readonly mode: ProofServerMode
  private readonly port: number
  private readonly host: string
  private readonly startTimeout: number
  private readonly healthTimeout: number
  private readonly dockerImage: string
  private readonly dockerTag: string
  private readonly externalUrl: string | null
  private containerId: string | null = null
  private running = false
  private docker: any = null

  constructor(config: Partial<ProofServerConfig> = {}) {
    this.mode = config.mode ?? 'docker'
    this.port = config.port ?? DEFAULT_PORT
    this.host = config.host ?? DEFAULT_HOST
    this.startTimeout = config.startTimeout ?? DEFAULT_START_TIMEOUT
    this.healthTimeout = config.healthTimeout ?? DEFAULT_HEALTH_TIMEOUT
    this.dockerImage = config.dockerImage ?? DEFAULT_IMAGE
    this.dockerTag = config.dockerTag ?? DEFAULT_TAG
    this.externalUrl = config.externalUrl ?? null
  }

  async start(): Promise<void> {
    if (this.running) return

    if (this.mode === 'external') {
      await this.checkExternalHealth()
      this.running = true
      return
    }

    // Docker mode
    const Dockerode = (await import('dockerode')).default
    this.docker = new Dockerode()

    // Check for existing container
    const existing = await this.findExistingContainer()
    if (existing) {
      const info = await existing.inspect()
      if (info.State.Running) {
        this.containerId = existing.id
        this.running = true
        return
      }
      await existing.remove({ force: true })
    }

    // Pull image if needed
    await this.pullImageIfNeeded()

    // Create and start container
    const container = await this.docker.createContainer({
      Image: `${this.dockerImage}:${this.dockerTag}`,
      name: CONTAINER_NAME,
      ExposedPorts: { [`${this.port}/tcp`]: {} },
      HostConfig: {
        PortBindings: {
          [`${this.port}/tcp`]: [{ HostPort: String(this.port) }],
        },
        AutoRemove: true,
      },
    })

    await container.start()
    this.containerId = container.id
    this.registerCleanupHandlers()
    await this.waitForReady()
    this.running = true
  }

  async stop(): Promise<void> {
    if (!this.running) return

    if (this.mode === 'external') {
      this.running = false
      return
    }

    if (this.docker && this.containerId) {
      try {
        const container = this.docker.getContainer(this.containerId)
        await container.stop()
      } catch {
        // Container may already be stopped/removed (AutoRemove)
      }
    }

    this.containerId = null
    this.running = false
  }

  async healthCheck(): Promise<boolean> {
    const url = this.getUrl()
    if (!url) return false

    try {
      const http = await import('node:http')
      return new Promise((resolve) => {
        const req = http.get(`${url}/health`, { timeout: this.healthTimeout }, (res) => {
          resolve(res.statusCode === 200)
        })
        req.on('error', () => resolve(false))
        req.on('timeout', () => {
          req.destroy()
          resolve(false)
        })
      })
    } catch {
      return false
    }
  }

  async waitForReady(): Promise<void> {
    const start = Date.now()
    while (Date.now() - start < this.startTimeout) {
      if (await this.healthCheck()) return
      await new Promise((r) => setTimeout(r, 1000))
    }
    throw new Error(`Proof server did not become ready within ${this.startTimeout}ms`)
  }

  getUrl(): string | null {
    if (this.mode === 'external') {
      return this.externalUrl
    }
    if (!this.running && !this.containerId) return null
    return `http://${this.host}:${this.port}`
  }

  getStatus(): ProofServerStatus {
    return {
      running: this.running,
      mode: this.mode,
      url: this.getUrl(),
    }
  }

  static async isDockerAvailable(): Promise<boolean> {
    try {
      const Dockerode = (await import('dockerode')).default
      const docker = new Dockerode()
      await docker.ping()
      return true
    } catch {
      return false
    }
  }

  private async findExistingContainer(): Promise<any> {
    try {
      const containers = await this.docker.listContainers({ all: true })
      const match = containers.find(
        (c: any) => c.Names?.some((n: string) => n === `/${CONTAINER_NAME}`),
      )
      return match ? this.docker.getContainer(match.Id) : null
    } catch {
      return null
    }
  }

  private async pullImageIfNeeded(): Promise<void> {
    const fullImage = `${this.dockerImage}:${this.dockerTag}`
    try {
      await this.docker.getImage(fullImage).inspect()
    } catch {
      await new Promise<void>((resolve, reject) => {
        this.docker.pull(fullImage, (err: any, stream: any) => {
          if (err) return reject(err)
          this.docker.modem.followProgress(stream, (err2: any) => {
            err2 ? reject(err2) : resolve()
          })
        })
      })
    }
  }

  private async checkExternalHealth(): Promise<void> {
    if (!this.externalUrl) {
      throw new Error('externalUrl is required in external mode')
    }
    const healthy = await this.healthCheck()
    if (!healthy) {
      throw new Error(`External proof server at ${this.externalUrl} is not reachable`)
    }
  }

  private registerCleanupHandlers(): void {
    const cleanup = () => {
      if (this.docker && this.containerId) {
        try {
          const container = this.docker.getContainer(this.containerId)
          container.stop().catch(() => {})
        } catch {
          // best-effort
        }
      }
    }
    process.on('exit', cleanup)
    process.on('SIGINT', cleanup)
    process.on('SIGTERM', cleanup)
  }
}
