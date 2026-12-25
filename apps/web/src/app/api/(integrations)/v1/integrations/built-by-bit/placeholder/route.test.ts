/** @jest-environment node */
import { handleBuiltByBitPlaceholder } from '@/lib/providers/built-by-bit-external';
import { isRateLimited } from '@/lib/security/rate-limiter';
import { prisma } from '@lukittu/shared';
import { NextRequest } from 'next/server';
import { POST } from './route';

jest.mock('next/server', () => jest.requireActual('next/server'));
jest.mock('../../../../../../../lib/providers/built-by-bit-external', () => ({
  handleBuiltByBitPlaceholder: jest.fn(),
}));
jest.mock('../../../../../../../lib/security/rate-limiter', () => ({
  isRateLimited: jest.fn(),
}));

const TEAM_ID = '123e4567-e89b-42d3-a456-426614174000';
const SECRET = 'bbb_'.padEnd(68, 'a');
const FIELDS = { user_id: '123456', resource_id: '7890', secret: SECRET };

const send = (
  body: BodyInit = new URLSearchParams(FIELDS),
  teamId: string = TEAM_ID,
) =>
  POST(
    new NextRequest(`http://localhost/placeholder?teamId=${teamId}`, {
      method: 'POST',
      body,
    }),
  );

const mockTeam = (integration: object | null) =>
  (prisma.team.findUnique as jest.Mock).mockResolvedValue({
    id: TEAM_ID,
    limits: {},
    builtByBitIntegration: integration,
  });

describe('BuiltByBit placeholder route', () => {
  beforeEach(() => {
    (isRateLimited as jest.Mock).mockResolvedValue(false);
    mockTeam({ id: 'bbb-1', active: true, apiSecret: SECRET });
    (handleBuiltByBitPlaceholder as jest.Mock).mockResolvedValue({
      success: true,
      licenseKey: 'LICENSE-KEY',
    });
  });

  test.each([
    ['omitted', {}],
    ['empty', { steam_id: '', version_id: '', version_number: '' }],
    ['"null"', { steam_id: 'null' }],
    [
      'present',
      {
        builtbybit: '1',
        steam_id: '76561198012345678',
        version_id: '54321',
        version_number: '1.4.2',
      },
    ],
  ])('returns the bare key when optional fields are %s', async (_, extra) => {
    const response = await send(new URLSearchParams({ ...FIELDS, ...extra }));

    expect(response.status).toBe(200);
    expect(await response.text()).toBe('LICENSE-KEY');
  });

  test('rejects an invalid teamId', async () => {
    expect((await send(undefined, 'nope')).status).toBe(400);
  });

  test('rejects when rate limited', async () => {
    (isRateLimited as jest.Mock).mockResolvedValue(true);
    expect((await send()).status).toBe(429);
  });

  test('rejects an unconfigured team', async () => {
    mockTeam(null);
    expect((await send()).status).toBe(404);
  });

  test('rejects an inactive integration', async () => {
    mockTeam({ id: 'bbb-1', active: false, apiSecret: SECRET });
    expect((await send()).status).toBe(403);
  });

  test('rejects a body that is not form data', async () => {
    expect((await send('{}')).status).toBe(400);
  });

  test.each(['user_id', 'resource_id', 'secret'])(
    'rejects a missing %s',
    async (field) => {
      const body = new URLSearchParams(FIELDS);
      body.delete(field);
      expect((await send(body)).status).toBe(400);
    },
  );

  test('rejects a wrong secret', async () => {
    mockTeam({
      id: 'bbb-1',
      active: true,
      apiSecret: 'bbb_'.padEnd(68, 'b'),
    });

    expect((await send()).status).toBe(401);
    expect(handleBuiltByBitPlaceholder).not.toHaveBeenCalled();
  });

  test('passes through handler errors', async () => {
    (handleBuiltByBitPlaceholder as jest.Mock).mockResolvedValue({
      status: 404,
      message: 'Team has reached the maximum number of licenses',
    });
    expect((await send()).status).toBe(404);
  });

  test('returns 500 when the handler throws', async () => {
    (handleBuiltByBitPlaceholder as jest.Mock).mockRejectedValue(
      new Error('boom'),
    );
    expect((await send()).status).toBe(500);
  });
});
