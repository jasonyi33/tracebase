import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { QueuedConsent } from './types';
import { logger } from './logger';

interface ConsentDB extends DBSchema {
  consents: {
    key: string;
    value: QueuedConsent;
    indexes: { 'by-timestamp': number };
  };
}

export class OfflineQueue {
  private db: Promise<IDBPDatabase<ConsentDB>>;
  private isProcessing: boolean = false;
  private processingInterval: number = 60000; // 1 minute
  private processingTimer: ReturnType<typeof setInterval> | null = null;
  private retryAttempts: Map<string, number> = new Map();
  private maxRetries: number = 5;
  private maxQueueSize: number = 100; // Maximum queue size as per FR-5
  
  constructor() {
    this.db = this.initDB();
    
    // Set up online/offline event listeners
    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.onOnline.bind(this));
      window.addEventListener('offline', this.onOffline.bind(this));
    }
  }
  
  /**
   * Handler for coming back online
   */
  private onOnline() {
    logger.debug('Network is online, starting to process queue');
    this.startProcessingQueue();
  }
  
  /**
   * Handler for going offline
   */
  private onOffline() {
    logger.debug('Network is offline, pausing queue processing');
    if (this.processingTimer) {
      clearInterval(this.processingTimer);
      this.processingTimer = null;
    }
  }

  private async initDB(): Promise<IDBPDatabase<ConsentDB>> {
    return openDB<ConsentDB>('tracebase-consents', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('consents')) {
          const store = db.createObjectStore('consents', { keyPath: 'id' });
          // Create an index for timestamp to handle FIFO queue when reaching size limits
          store.createIndex('by-timestamp', 'timestamp', { unique: false });
        }
      },
    });
  }

  /**
   * Add a consent record to the offline queue
   * Enforces maximum queue size (FR-5)
   */
  async addToQueue(consent: QueuedConsent): Promise<string> {
    try {
      const db = await this.db;
      const count = await db.count('consents');
      
      // If queue is full, remove oldest item
      if (count >= this.maxQueueSize) {
        const tx = db.transaction('consents', 'readwrite');
        const store = tx.objectStore('consents');
        const index = store.index('by-timestamp');
        const oldestConsent = await index.getKey(IDBKeyRange.lowerBound(0));
        
        if (oldestConsent) {
          logger.warn(`Queue limit (${this.maxQueueSize}) reached, removing oldest item`);
          await store.delete(oldestConsent);
        }
        
        await tx.done;
      }
      
      // Add new item to queue
      await db.add('consents', consent);
      this.retryAttempts.set(consent.id, 0);
      
      logger.debug(`Added consent ${consent.id} to offline queue. Queue size: ${await this.getQueueLength()}`);
      this.startProcessingQueue();
      return consent.id;
    } catch (error) {
      logger.error('Failed to add consent to queue:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to queue consent: ${errorMessage}`);
    }
  }

  /**
   * Start processing the queued consents if not already processing
   * Sets up an interval for continuous processing
   */
  startProcessingQueue(): void {
    if (!this.isProcessing && !this.processingTimer) {
      // Process immediately first
      this.processQueue()
        .then(async () => {
          const remaining = await this.getQueueLength();
          logger.debug(`Initial queue processing completed. ${remaining} items remaining.`);
        })
        .catch(err => logger.error('Error during initial queue processing:', err));

      // Then set up interval for continuous processing
      this.processingTimer = setInterval(() => {
        if (navigator.onLine) {
          this.processQueue()
            .catch(err => logger.error('Error during scheduled queue processing:', err));
        } else {
          logger.debug('Network offline, skipping scheduled processing');
        }
      }, this.processingInterval);
      
      logger.debug(`Queue processing started, will check every ${this.processingInterval/1000} seconds`);
    }
  }

  /**
   * Process the queued consents when online
   * Implements exponential backoff for retries (FR-5)
   */
  private async processQueue(): Promise<void> {
    if (this.isProcessing || !navigator.onLine) return;

    try {
      this.isProcessing = true;
      const db = await this.db;
      const tx = db.transaction('consents', 'readwrite');
      const store = tx.objectStore('consents');
      const index = store.index('by-timestamp');
      
      // Get the oldest 10 consents
      const consents = await index.getAll(IDBKeyRange.lowerBound(0), 10);
      
      if (consents.length === 0) {
        this.isProcessing = false;
        return;
      }
      
      const now = Date.now();
      
      // Process each consent with exponential backoff
      for (const consent of consents) {
        const retryCount = this.retryAttempts.get(consent.id) || 0;
        
        // If we've reached max retries, remove from queue and log
        if (retryCount >= this.maxRetries) {
          logger.warn(`Maximum retries (${this.maxRetries}) reached for consent ${consent.id}, removing from queue`);
          await store.delete(consent.id);
          this.retryAttempts.delete(consent.id);
          continue;
        }
        
        // If it's not time to retry yet due to backoff, skip this consent
        if (retryCount > 0) {
          // Calculate backoff time: 2^retry * 1000ms (1s, 2s, 4s, 8s, 16s)
          const backoffTime = Math.pow(2, retryCount) * 1000;
          const nextRetryTime = (consent.lastRetryTimestamp || consent.timestamp) + backoffTime;
          
          if (now < nextRetryTime) {
            logger.debug(`Skipping consent ${consent.id}, next retry in ${(nextRetryTime - now)/1000}s`);
            continue;
          }
        }
        
        try {
          // Call external function to process consent
          await this.processConsent(consent);
          
          // Success - remove from queue and retry tracking
          await store.delete(consent.id);
          this.retryAttempts.delete(consent.id);
          logger.debug(`Successfully processed consent ${consent.id} from queue`);
        } catch (error) {
          // Update retry count and timestamp
          const newRetryCount = retryCount + 1;
          this.retryAttempts.set(consent.id, newRetryCount);
          
          // Update the consent with the latest retry timestamp
          consent.lastRetryTimestamp = now;
          await store.put(consent);
          
          const backoffTime = Math.pow(2, newRetryCount);
          logger.error(`Failed to process consent ${consent.id} (attempt ${newRetryCount}/${this.maxRetries}), next retry in ${backoffTime}s`, error);
        }
      }
      
      await tx.done;
      
      // If we still have items in the queue, schedule the next processing
      const remainingCount = await this.getQueueLength();
      if (remainingCount > 0) {
        logger.debug(`${remainingCount} items remaining in queue, scheduling next processing`);
      }
    } catch (error) {
      logger.error('Error processing offline queue:', error);
    } finally {
      this.isProcessing = false;
    }
  }
  
  /**
   * Process a single consent record
   * This would normally be implemented by the TracebaseClient
   */
  async processConsent(consent: QueuedConsent): Promise<void> {
    // This is a placeholder - the actual implementation will be provided
    // by the client that instantiates the queue
    logger.debug('Processing queued consent:', consent);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  /**
   * Set the function to process consent records
   */
  setConsentProcessor(processor: (consent: QueuedConsent) => Promise<void>): void {
    this.processConsent = processor;
  }
  
  /**
   * Get the number of items in the queue
   */
  async getQueueLength(): Promise<number> {
    const db = await this.db;
    return await db.count('consents');
  }
  
  /**
   * Stop processing the queue
   */
  stopProcessing(): void {
    if (this.processingTimer) {
      clearInterval(this.processingTimer);
      this.processingTimer = null;
    }
  }
  
  /**
   * Clear the entire queue
   */
  async clearQueue(): Promise<void> {
    const db = await this.db;
    await db.clear('consents');
  }
}