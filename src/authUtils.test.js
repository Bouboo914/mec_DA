import { jwtDecode } from 'jwt-decode';
import { hasValidAccessToken } from './authUtils';

jest.mock('jwt-decode', () => ({
  jwtDecode: jest.fn(),
}));

describe('access token validation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('accepts a token that has not expired', () => {
    jwtDecode.mockReturnValue({ exp: 200 });

    expect(hasValidAccessToken('token', 199000)).toBe(true);
  });

  test('rejects expired, malformed, or missing-expiration tokens', () => {
    jwtDecode.mockReturnValue({ exp: 199 });
    expect(hasValidAccessToken('expired-token', 199000)).toBe(false);

    jwtDecode.mockImplementation(() => {
      throw new Error('Invalid token');
    });
    expect(hasValidAccessToken('malformed-token', 199000)).toBe(false);
    expect(hasValidAccessToken(null, 199000)).toBe(false);

    jwtDecode.mockReturnValue({});
    expect(hasValidAccessToken('token-without-exp', 199000)).toBe(false);
  });
});
