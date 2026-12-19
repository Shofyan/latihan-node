import { test, expect } from '@playwright/test';

test('allows local Flutter preflight and exposes origin on API errors', async ({ request }) => {
  const origin = 'http://localhost:54321';
  const preflight = await request.fetch('/api/users', {
    method: 'OPTIONS',
    headers: { Origin: origin, 'Access-Control-Request-Method': 'PUT', 'Access-Control-Request-Headers': 'content-type' },
  });
  expect(preflight.status()).toBe(204);
  expect(preflight.headers()['access-control-allow-origin']).toBe(origin);
  expect(preflight.headers()['access-control-allow-methods']).toContain('DELETE');
  expect(preflight.headers()['access-control-allow-headers']).toBe('Content-Type');
  const invalid = await request.get('/api/users/invalid', { headers: { Origin: origin } });
  expect(invalid.status()).toBe(400);
  expect(invalid.headers()['access-control-allow-origin']).toBe(origin);
});

test('does not allow an unconfigured external origin', async ({ request }) => {
  const response = await request.fetch('/api/users', { method: 'OPTIONS', headers: { Origin: 'https://untrusted.example' } });
  expect(response.headers()['access-control-allow-origin']).toBeUndefined();
});
