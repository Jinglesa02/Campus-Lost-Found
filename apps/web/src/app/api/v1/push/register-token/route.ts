import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { handleApiError, okJson, supabaseUnconfiguredJson } from '@/lib/server/api-response';
import { requireSession } from '@/lib/server/auth-guard';

const schema = z.object({
  expoPushToken: z.string().min(10).max(255),
  platform: z.enum(['ios', 'android', 'web']),
});

export async function POST(request: Request) {
  try {
    const auth = await requireSession();
    if (!auth.ok) return auth.response;

    const body = schema.parse(await request.json());
    const supabase = await createSupabaseServerClient();
    if (!supabase) return supabaseUnconfiguredJson();

    const { error } = await supabase.from('device_push_tokens').upsert(
      {
        user_id: auth.session.userId,
        expo_push_token: body.expoPushToken,
        platform: body.platform,
        last_seen_at: new Date().toISOString(),
      },
      { onConflict: 'expo_push_token' },
    );

    if (error) return handleApiError(error);
    return okJson({ registered: true }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
