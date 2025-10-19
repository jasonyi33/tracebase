import { OfflineQueue } from '../src/queue';

// Mock the IDB library
jest.mock('idb', () => {
  const mockDb = {
    add: jest.fn().mockResolvedValue('id-123'),
    delete: jest.fn().mockResolvedValue(undefined),
    count: jest.fn().mockResolvedValue(3),
    clear: jest.fn().mockResolvedValue(undefined)
  };
  
  const mockIndex = {
    getAll: jest.fn().mockResolvedValue([])
  };
  
  const mockStore = {
    index: jest.fn().mockReturnValue(mockIndex),
    delete: mockDb.delete
  };
  
  const mockTransaction = {
    objectStore: jest.fn().mockReturnValue(mockStore),
    done: Promise.resolve()
  };
  
  const mockIDBInstance = {
    add: mockDb.add,
    count: mockDb.count,
    clear: mockDb.clear,
    transaction: jest.fn().mockReturnValue(mockTransaction),
    createObjectStore: jest.fn(),
  };
  
  return {
    openDB: jest.fn().mockResolvedValue(mockIDBInstance)
  };
});

describe('OfflineQueue', () => {
  let queue: OfflineQueue;
  
  beforeEach(() => {
    jest.useFakeTimers();
    
    // Mock navigator.onLine
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: true
    });
    
    queue = new OfflineQueue();
  });
  
  afterEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
  });
  
  it('should add consent to the queue', async () => {
    const consent = {
      id: 'test-id',
      user_id: 'user-123',
      policy_id: 'policy-123',
      purposes: ['ml_training'],
      data_types: ['chat_messages'],
      timestamp: Date.now()
    };
    
    const id = await queue.addToQueue(consent);
    
    // Check that the DB add method was called with the consent
    const db = await (queue as any).db;
    expect(db.add).toHaveBeenCalledWith('consents', consent);
  });
  
  it('should start processing queue after adding consent', async () => {
    // Spy on the startProcessingQueue method
    const spy = jest.spyOn(queue, 'startProcessingQueue');
    
    const consent = {
      id: 'test-id',
      user_id: 'user-123',
      policy_id: 'policy-123',
      purposes: ['ml_training'],
      data_types: ['chat_messages'],
      timestamp: Date.now()
    };
    
    await queue.addToQueue(consent);
    
    // Check that startProcessingQueue was called
    expect(spy).toHaveBeenCalled();
  });
  
  it('should return queue length', async () => {
    const length = await queue.getQueueLength();
    
    // Should match our mocked count value
    expect(length).toBe(3);
    
    // Check that the DB count method was called
    const db = await (queue as any).db;
    expect(db.count).toHaveBeenCalledWith('consents');
  });
  
  it('should clear the queue', async () => {
    await queue.clearQueue();
    
    // Check that the DB clear method was called
    const db = await (queue as any).db;
    expect(db.clear).toHaveBeenCalledWith('consents');
  });
  
  it('should stop processing when requested', () => {
    // Mock clearInterval
    const originalClearInterval = window.clearInterval;
    const clearIntervalMock = jest.fn();
    window.clearInterval = clearIntervalMock;
    
    try {
      // Start processing
      queue.startProcessingQueue();
      
      // Stop processing
      queue.stopProcessing();
      
      // Timer should be cleared
      expect(clearIntervalMock).toHaveBeenCalled();
      expect((queue as any).processingTimer).toBeNull();
    } finally {
      // Restore original clearInterval
      window.clearInterval = originalClearInterval;
    }
  });
  
  it('should process queued consents periodically', async () => {
    // Set up mock for processQueue
    const processQueueSpy = jest.spyOn(queue as any, 'processQueue');
    
    // Start processing
    queue.startProcessingQueue();
    
    // processQueue should be called initially
    expect(processQueueSpy).toHaveBeenCalledTimes(1);
    
    // Fast-forward time
    jest.advanceTimersByTime(60000);
    
    // processQueue should be called again after the interval
    expect(processQueueSpy).toHaveBeenCalledTimes(2);
  });
  
  it('should allow setting a custom consent processor', async () => {
    const mockProcessor = jest.fn().mockResolvedValue(undefined);
    queue.setConsentProcessor(mockProcessor);
    
    const consent = {
      id: 'test-id',
      user_id: 'user-123',
      policy_id: 'policy-123',
      purposes: ['ml_training'],
      data_types: ['chat_messages'],
      timestamp: Date.now()
    };
    
    // Call the processConsent method directly
    await (queue as any).processConsent(consent);
    
    // Check that our custom processor was called
    expect(mockProcessor).toHaveBeenCalledWith(consent);
  });
});