describe('OAuth callback URL parsing', () => {
  it('should extract token from OAuth callback URL', () => {
    const callbackUrl = 'nestfeed://oauth?provider=google&token=jwt-token-abc123';

    const urlObj = new URL(callbackUrl);
    const token = urlObj.searchParams.get('token');

    expect(token).toBe('jwt-token-abc123');
    expect(token).not.toBe(callbackUrl);
  });

  it('should extract token from OAuth callback URL with different providers', () => {
    const discordUrl = 'nestfeed://oauth?provider=discord&token=discord-token-xyz';
    const discordUrlObj = new URL(discordUrl);
    expect(discordUrlObj.searchParams.get('token')).toBe('discord-token-xyz');
  });

  it('should return null when no token parameter exists', () => {
    const noTokenUrl = 'nestfeed://oauth?provider=google';
    const urlObj = new URL(noTokenUrl);
    expect(urlObj.searchParams.get('token')).toBeNull();
  });

  it('should handle URL with additional query parameters', () => {
    const complexUrl = 'nestfeed://oauth?provider=google&token=my-token&state=xyz&scope=email';
    const urlObj = new URL(complexUrl);
    expect(urlObj.searchParams.get('token')).toBe('my-token');
    expect(urlObj.searchParams.get('provider')).toBe('google');
  });
});
