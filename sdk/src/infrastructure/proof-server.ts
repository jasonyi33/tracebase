/**
 * Proof Server lifecycle management.
 *
 * Abstracts Docker, binary, and remote modes for the Midnight proof server.
 * The proof server is required for generating ZK proofs.
 */

import { DockerManager } from './docker-manager';
import { ChildProcess, spawn } from 'child_process';

export type ProofServerMode = 'docker' | 'binary' | 'remote';

export interface ProofServerConfig {
  mode: ProofServerMode;
  port: number;
  host: string;
  healthCheckInterval: number;
  healthCheckTimeout: number;
  remoteUrl?: string;
  binaryPath?: string;
}

const DEFAULT_CONFIG: ProofServerConfig = {
  mode: 'docker',
  port: 6300,
  host: '127.0.0.1',
  healthCheckInterval: 2000,
  healthCheckTimeout: 30000,
};

export class ProofServer {
  private config: ProofServerConfig;
  private dockerManager: DockerManager | null = null;
  private binaryProcess: ChildProcess | null = null;
  private healthy: boolean = false;

  constructor(config?: Partial<ProofServerConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /** Start the proof server */
  async start(): Promise<void> {
    // If already healthy, skip
    if (await this.healthCheck()) {
      this.healthy = true;
      return;
    }

    switch (this.config.mode) {
      case 'docker':
        await this.startDocker();
        break;
      case 'binary':
        await this.startBinary();
        break;
      case 'remote':
        // Remote mode: just verify the remote is reachable
        break;
    }

    await this.waitForReady();
  }

  /** Stop the proof server */
  async stop(): Promise<void> {
    this.healthy = false;

    if (this.dockerManager) {
      await this.dockerManager.stopContainer();
      this.dockerManager = null;
    }

    if (this.binaryProcess) {
      this.binaryProcess.kill('SIGTERM');
      this.binaryProcess = null;
    }
  }

  /** Health check: GET http://{host}:{port}/health */
  async healthCheck(): Promise<boolean> {
    try {
      const url = `${this.getUrl()}/health`;
      const response = await fetch(url, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      });
      this.healthy = response.ok;
      return this.healthy;
    } catch {
      this.healthy = false;
      return false;
    }
  }

  /** Wait for proof server to become healthy (with timeout) */
  async waitForReady(): Promise<void> {
    const startTime = Date.now();
    const { healthCheckInterval, healthCheckTimeout } = this.config;

    while (Date.now() - startTime < healthCheckTimeout) {
      if (await this.healthCheck()) {
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, healthCheckInterval));
    }

    throw new Error(
      `Proof server failed to become healthy within ${healthCheckTimeout}ms. ` +
        `URL: ${this.getUrl()}`
    );
  }

  /** Get the proof server URL */
  getUrl(): string {
    if (this.config.mode === 'remote' && this.config.remoteUrl) {
      return this.config.remoteUrl;
    }
    return `http://${this.config.host}:${this.config.port}`;
  }

  /** Check if proof server is running and healthy */
  isHealthy(): boolean {
    return this.healthy;
  }

  /** Start Docker-based proof server */
  private async startDocker(): Promise<void> {
    const isAvailable = await DockerManager.isDockerAvailable();
    if (!isAvailable) {
      throw new Error(
        'Docker is not available. Install Docker or use mode: "binary" or "remote".'
      );
    }

    this.dockerManager = new DockerManager({
      hostPort: this.config.port,
      containerPort: this.config.port,
    });

    await this.dockerManager.startContainer();
  }

  /** Start binary-based proof server */
  private async startBinary(): Promise<void> {
    const binaryPath = this.config.binaryPath;
    if (!binaryPath) {
      throw new Error(
        'binaryPath is required for binary mode. Set config.binaryPath.'
      );
    }

    this.binaryProcess = spawn(binaryPath, [], {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        PORT: String(this.config.port),
      },
    });

    this.binaryProcess.on('error', (err) => {
      console.error(`Proof server binary error: ${err.message}`);
      this.healthy = false;
    });

    this.binaryProcess.on('exit', (code) => {
      if (code !== 0 && code !== null) {
        console.error(`Proof server binary exited with code ${code}`);
      }
      this.healthy = false;
      this.binaryProcess = null;
    });

    // Register cleanup on process exit
    const cleanup = () => {
      this.stop().catch(() => {});
    };
    process.once('SIGINT', cleanup);
    process.once('SIGTERM', cleanup);
  }
}
