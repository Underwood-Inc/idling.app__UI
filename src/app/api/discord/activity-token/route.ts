import { getDiscordApplicationClientId } from '@lib/discord/getDiscordApplicationClientId';
import type {
  DiscordActivityTokenRequestBody,
  DiscordActivityTokenResponseBody,
} from '@lib/discord/discordActivityToken.types';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

interface DiscordOauthTokenPayload {
  access_token?: string;
  error?: string;
  error_description?: string;
}

export async function POST(request: Request): Promise<NextResponse> {
  const clientId = getDiscordApplicationClientId();
  const clientSecret = process.env.DISCORD_CLIENT_SECRET?.trim();

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: 'Discord Activity OAuth is not configured on this server.' },
      { status: 503 }
    );
  }

  let body: DiscordActivityTokenRequestBody;
  try {
    body = (await request.json()) as DiscordActivityTokenRequestBody;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const code = body.code?.trim();
  if (!code) {
    return NextResponse.json({ error: 'Missing OAuth code.' }, { status: 400 });
  }

  const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'authorization_code',
      code,
    }),
  });

  const tokenJson = (await tokenResponse.json()) as DiscordOauthTokenPayload;

  if (!tokenResponse.ok || !tokenJson.access_token) {
    return NextResponse.json(
      {
        error: tokenJson.error_description ?? tokenJson.error ?? 'Token exchange failed.',
      },
      { status: 502 }
    );
  }

  const responseBody: DiscordActivityTokenResponseBody = {
    access_token: tokenJson.access_token,
  };

  return NextResponse.json(responseBody);
}