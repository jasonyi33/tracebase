/**
 * Docker container lifecycle management for the Midnight proof server.
 *
 * Uses dockerode (no shell commands) for cross-platform compatibility.
 * Manages the proof server container: pull, start, stop, health check.
 */

import Docker from 'dockerode';

export interface DockerManagerConfig {
  imageName: string;
  imageTag: string;
  containerName: string;
  hostPort: number;
  containerPort: number;
  networkMode?: string;
  autoRemove: boolean;
}

const DEFAULT_CONFIG: DockerManagerConfig = {
  imageName: 'midnightnetwork/proof-server',
  imageTag: 'latest',
  containerName: 'tracebase-proof-server',
  hostPort: 6300,
  containerPort: 6300,
  networkMode: 'bridge',
  autoRemove: true,
};

export class DockerManager {
  private docker: Docker;
  private containerId: string | null = null;
  private config: DockerManagerConfig;

  constructor(config?: Partial<DockerManagerConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.docker = new Docker();
  }

  /** Check if Docker is available on this system */
  static async isDockerAvailable(): Promise<boolean> {
    try {
      const docker = new Docker();
      await docker.ping();
      return true;
    } catch {
      return false;
    }
  }

  /** Pull the proof server image if not present locally */
  async pullImage(): Promise<void> {
    const imageRef = `${this.config.imageName}:${this.config.imageTag}`;

    // Check if image already exists
    try {
      const image = this.docker.getImage(imageRef);
      await image.inspect();
      return; // Already pulled
    } catch {
      // Image not found, need to pull
    }

    return new Promise((resolve, reject) => {
      this.docker.pull(imageRef, (err: Error | null, stream: NodeJS.ReadableStream) => {
        if (err) {
          reject(new Error(`Failed to pull image ${imageRef}: ${err.message}`));
          return;
        }

        // Follow the pull progress
        this.docker.modem.followProgress(
          stream,
          (pullErr: Error | null) => {
            if (pullErr) {
              reject(new Error(`Image pull failed: ${pullErr.message}`));
            } else {
              resolve();
            }
          }
        );
      });
    });
  }

  /** Start a new proof server container */
  async startContainer(): Promise<string> {
    const imageRef = `${this.config.imageName}:${this.config.imageTag}`;

    // Check if a container with the same name already exists
    const existing = await this.findExistingContainer();
    if (existing) {
      const info = await existing.inspect();
      if (info.State.Running) {
        this.containerId = info.Id;
        return this.containerId!;
      }
      // Container exists but not running — remove and recreate
      await existing.remove({ force: true });
    }

    // Pull image if needed
    await this.pullImage();

    // Create container
    const container = await this.docker.createContainer({
      Image: imageRef,
      name: this.config.containerName,
      ExposedPorts: {
        [`${this.config.containerPort}/tcp`]: {},
      },
      HostConfig: {
        PortBindings: {
          [`${this.config.containerPort}/tcp`]: [
            { HostPort: String(this.config.hostPort) },
          ],
        },
        AutoRemove: this.config.autoRemove,
        NetworkMode: this.config.networkMode,
      },
    });

    await container.start();
    this.containerId = container.id;

    // Register cleanup on process exit
    const cleanup = () => {
      this.stopContainer().catch(() => {});
    };
    process.once('SIGINT', cleanup);
    process.once('SIGTERM', cleanup);
    process.once('exit', cleanup);

    return this.containerId!;
  }

  /** Stop and remove the container */
  async stopContainer(): Promise<void> {
    if (!this.containerId) {
      // Try to find by name
      const existing = await this.findExistingContainer();
      if (existing) {
        await existing.stop().catch(() => {});
        if (!this.config.autoRemove) {
          await existing.remove({ force: true }).catch(() => {});
        }
      }
      return;
    }

    try {
      const container = this.docker.getContainer(this.containerId);
      await container.stop();
      if (!this.config.autoRemove) {
        await container.remove({ force: true });
      }
    } catch {
      // Container may already be stopped/removed
    } finally {
      this.containerId = null;
    }
  }

  /** Check if the container is running */
  async isRunning(): Promise<boolean> {
    const container = await this.findExistingContainer();
    if (!container) return false;

    try {
      const info = await container.inspect();
      return info.State.Running;
    } catch {
      return false;
    }
  }

  /** Get container logs (for debugging) */
  async getLogs(tail: number = 100): Promise<string> {
    const container = await this.findExistingContainer();
    if (!container) return '';

    const logs = await container.logs({
      stdout: true,
      stderr: true,
      tail,
    });

    return logs.toString();
  }

  /** Find an existing container by name */
  private async findExistingContainer(): Promise<Docker.Container | null> {
    try {
      const containers = await this.docker.listContainers({
        all: true,
        filters: { name: [this.config.containerName] },
      });

      if (containers.length > 0) {
        return this.docker.getContainer(containers[0].Id);
      }
    } catch {
      // Docker may not be available
    }
    return null;
  }
}
