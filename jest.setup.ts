import '@testing-library/jest-dom';

import '@/__tests__/__mocks__';

jest.mock('@openobserve/mobile-react-native', () => {
  return require('@openobserve/mobile-react-native/jest');
});

globalThis.ResizeObserver = jest.fn(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

(globalThis as any).ReactNativePublicAPI = {
  __DEV__: false,
  warning: () => {},
  error: () => {},
  global: {},
};

const originalWarn = console.warn;
const originalError = console.error;

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  console.warn = jest.fn((...args) => originalWarn(...args));
  console.error = jest.fn((...args) => originalError(...args));
});

afterEach(() => {
  console.warn = originalWarn;
  console.error = originalError;
  jest.useRealTimers();
});
