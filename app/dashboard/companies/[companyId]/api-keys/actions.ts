'use server';

import { refresh } from 'next/cache';

import { failure, success, validationError, type ActionState } from '@/lib/action-state';
import { authorizeCompanyAction } from '@/lib/auth/company';
import { createApiKey, revokeApiKey } from '@/lib/services/api-keys';
import { apiKeySchema } from '@/lib/validation/hr';

export async function createApiKeyAction(
  companyId: string,
  _prev: ActionState<{ id: string; token: string }>,
  formData: FormData,
): Promise<ActionState<{ id: string; token: string }>> {
  const parsed = apiKeySchema.safeParse({ name: formData.get('name'), scopes: formData.getAll('scopes') });
  if (!parsed.success) return validationError(parsed.error, formData);

  let created: { id: string; token: string };
  try {
    const ctx = await authorizeCompanyAction(companyId, 'apiKeys.manage');
    created = await createApiKey({ type: 'user', id: ctx.user.id }, companyId, parsed.data);
  } catch (error) {
    return failure(error, formData);
  }
  refresh();
  return success('Az API-kulcsot létrehoztuk.', { id: created.id, token: created.token });
}

export async function revokeApiKeyAction(companyId: string, keyId: string): Promise<ActionState> {
  try {
    const ctx = await authorizeCompanyAction(companyId, 'apiKeys.manage');
    await revokeApiKey(ctx.actor, companyId, keyId);
  } catch (error) {
    return failure(error);
  }
  refresh();
  return success('Az API-kulcsot visszavontuk. A vele küldött kéréseket mostantól elutasítjuk.');
}
