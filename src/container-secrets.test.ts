import { describe, it, expect, vi, beforeEach } from 'vitest';

const envValues = vi.hoisted(() => ({}) as Record<string, string>);

vi.mock('./env.js', () => ({
  readEnvFile: vi.fn((keys: string[]) => {
    const out: Record<string, string> = {};
    for (const k of keys) if (envValues[k]) out[k] = envValues[k];
    return out;
  }),
}));

vi.mock('./config.js', () => ({
  CONTAINER_IMAGE: 'nanoclaw-agent:latest',
  CONTAINER_MAX_OUTPUT_SIZE: 10485760,
  CONTAINER_TIMEOUT: 1800000,
  DATA_DIR: '/tmp/nanoclaw-test-data',
  GROUPS_DIR: '/tmp/nanoclaw-test-groups',
  IDLE_TIMEOUT: 1800000,
  TIMEZONE: 'UTC',
}));

vi.mock('./logger.js', () => ({
  logger: { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

import { readEnvFile } from './env.js';
import { readSecrets } from './container-runner.js';

describe('readSecrets (subscription-first credentials)', () => {
  beforeEach(() => {
    for (const k of Object.keys(envValues)) delete envValues[k];
    vi.mocked(readEnvFile).mockClear();
  });

  it('passes the OAuth token and never the API key by default', () => {
    envValues.CLAUDE_CODE_OAUTH_TOKEN = 'oauth-fixture';
    envValues.ANTHROPIC_API_KEY = 'key-fixture';
    const secrets = readSecrets();
    expect(secrets).toEqual({ CLAUDE_CODE_OAUTH_TOKEN: 'oauth-fixture' });
    const requested = vi.mocked(readEnvFile).mock.calls.flatMap((c) => c[0]);
    expect(requested).not.toContain('ANTHROPIC_API_KEY');
  });

  it('passes no API key when only an API key is configured', () => {
    envValues.ANTHROPIC_API_KEY = 'key-fixture';
    expect(readSecrets()).toEqual({});
  });

  it('passes the API key only with the explicit opt-in', () => {
    envValues.CLAUDE_CODE_OAUTH_TOKEN = 'oauth-fixture';
    envValues.ANTHROPIC_API_KEY = 'key-fixture';
    envValues.NANOCLAW_ALLOW_API_KEY = 'true';
    expect(readSecrets()).toEqual({
      CLAUDE_CODE_OAUTH_TOKEN: 'oauth-fixture',
      ANTHROPIC_API_KEY: 'key-fixture',
    });
  });
});
