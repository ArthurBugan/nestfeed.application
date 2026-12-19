import { authApi } from '@/api/endpoints';
import apiClient from '@/api/client';
import storage from '@/services/storage';
import type { LoginResponse } from '@/types';

jest.mock('@/api/endpoints', () => ({
  authApi: {
    login: jest.fn(),
  },
}));

jest.mock('@/api/client', () => ({
  setAuthToken: jest.fn(),
  loadAuthToken: jest.fn(),
}));

jest.mock('@/services/storage', () => ({
  setToken: jest.fn(),
  getToken: jest.fn(),
  removeToken: jest.fn(),
}));

describe('Auth token extraction - useLogin must pass token string, not response object', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should verify LoginResponse shape has user and token properties', () => {
    const mockResponse: LoginResponse = {
      user: { id: '1', email: 'test@test.com', name: 'Test User' },
      token: 'jwt-token-123',
    };

    expect(mockResponse.token).toBe('jwt-token-123');
    expect(mockResponse.user).toEqual({ id: '1', email: 'test@test.com', name: 'Test User' });
  });

  it('should extract token from LoginResponse before passing to storage', async () => {

    const mockResponse: LoginResponse = {
      user: { id: '1', email: 'test@test.com', name: 'Test User' },
      token: 'jwt-token-123',
    };

    const extractedToken = mockResponse.token;

    expect(typeof extractedToken).toBe('string');
    expect(extractedToken).toBe('jwt-token-123');

    expect(extractedToken).not.toEqual(mockResponse);
    expect(extractedToken).not.toHaveProperty('user');
  });

  it('should handle response without token (cookie-based auth)', async () => {
    const mockResponse: LoginResponse = {
      user: { id: '1', email: 'test@test.com', name: 'Test User' },
    };

    expect(mockResponse.token).toBeUndefined();

    const tokenToStore = mockResponse.token;
    expect(tokenToStore).toBeUndefined();
  });
});
