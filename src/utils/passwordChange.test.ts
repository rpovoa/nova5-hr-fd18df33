/// <reference types="bun" />
import { describe, expect, it } from 'bun:test';
import type { Session, User } from '@supabase/supabase-js';
import { completeTemporaryPasswordChange, refreshVerifiedSession } from './passwordChange';

const user = (required: boolean): User => ({
  id: 'test-user', app_metadata: {}, user_metadata: { force_password_change: required },
  aud: 'authenticated', created_at: '2026-10-29T00:00:00Z',
});
const session = (required: boolean): Session => ({
  access_token: 'test-token', refresh_token: 'test-refresh', expires_in: 3600,
  token_type: 'bearer', user: user(required),
});

describe('first-login password change', () => {
  it('uses verified metadata instead of the stale temporary-password flag', async () => {
    const result = await refreshVerifiedSession({
      refreshSession: async () => ({ data: { session: session(true) }, error: null }),
      getUser: async () => ({ data: { user: user(false) }, error: null }),
    });
    expect(result.user.user_metadata.force_password_change).toBe(false);
  });

  it('completes only after the mandatory-change flag is cleared', async () => {
    let refreshed = false;
    await completeTemporaryPasswordChange(
      async () => ({ data: { success: true }, error: null }),
      async () => { refreshed = true; return user(false); },
    );
    expect(refreshed).toBe(true);
  });

  it('does not claim completion while the mandatory-change flag is still set', async () => {
    await expect(completeTemporaryPasswordChange(
      async () => ({ data: { success: true }, error: null }),
      async () => user(true),
    )).rejects.toThrow('temporary-password requirement was not removed');
  });

  it('surfaces a failed token refresh instead of silently using the old session', async () => {
    await expect(refreshVerifiedSession({
      refreshSession: async () => ({ data: { session: null }, error: new Error('refresh failed') }),
      getUser: async () => ({ data: { user: user(false) }, error: null }),
    })).rejects.toThrow('refresh failed');
  });

  it('never refreshes or unlocks access after a failed password update', async () => {
    let refreshed = false;
    await expect(completeTemporaryPasswordChange(
      async () => ({ data: { success: false }, error: null }),
      async () => { refreshed = true; return user(false); },
    )).rejects.toThrow('Could not confirm');
    expect(refreshed).toBe(false);
  });
});