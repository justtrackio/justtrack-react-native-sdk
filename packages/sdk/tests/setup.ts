/**
 * Jest setup file - runs before all tests
 */

// Mock console.error to avoid cluttering test output
global.console = {
  ...console,
  error: jest.fn(),
};

// Mock React Native's TurboModuleRegistry and NativeModules
jest.mock('react-native', () => {
  const listeners: { [event: string]: Array<(data: any) => void> } = {};

  return {
    TurboModuleRegistry: {
      get: jest.fn(),
    },
    NativeModules: {},
    NativeEventEmitter: jest.fn().mockImplementation(() => ({
      addListener: jest.fn().mockImplementation((eventName: string, handler: (data: any) => void) => {
        if (!listeners[eventName]) {
          listeners[eventName] = [];
        }
        listeners[eventName].push(handler);
        return {
          remove: jest.fn(() => {
            const index = listeners[eventName].indexOf(handler);
            if (index > -1) {
              listeners[eventName].splice(index, 1);
            }
          }),
        };
      }),
      emit: jest.fn((eventName: string, data: any) => {
        if (listeners[eventName]) {
          listeners[eventName].forEach(handler => handler(data));
        }
      }),
      removeAllListeners: jest.fn((eventName?: string) => {
        if (eventName) {
          listeners[eventName] = [];
        } else {
          Object.keys(listeners).forEach(key => {
            listeners[key] = [];
          });
        }
      }),
      removeSubscription: jest.fn(),
    })),
    Platform: {
      OS: 'ios',
      select: jest.fn((obj) => obj.ios),
    },
  };
});
