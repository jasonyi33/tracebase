// Set up mock for matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock IndexedDB
const mockIDBFactory = {
  open: jest.fn().mockImplementation(() => ({
    result: {
      transaction: jest.fn().mockReturnValue({
        objectStore: jest.fn().mockReturnValue({
          put: jest.fn(),
          getAll: jest.fn().mockReturnValue({ result: [] }),
          delete: jest.fn()
        })
      })
    },
    onupgradeneeded: null,
    onsuccess: function() { this.result = {}; }
  }))
};

global.indexedDB = mockIDBFactory;
global.IDBKeyRange = {
  lowerBound: jest.fn(),
  upperBound: jest.fn()
};

Object.defineProperty(window, 'indexedDB', {
  value: indexedDB
});

// Mock navigator.onLine
Object.defineProperty(navigator, 'onLine', {
  writable: true,
  value: true
});