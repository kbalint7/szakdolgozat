import { and, eq, ne, sql } from 'drizzle-orm';

import { db } from '@/db/drizzle';
import { auditLog, users } from '@/db/schema';
import { DomainError } from '@/lib/errors';
import { emailSchema } from '@/lib/validation/auth';

import { audit, type Actor } from './audit';

export const PLATFORM_ADMIN_INITIALIZED = 'platform_admin.initialized';

export const operatorActor: Actor = { type: 'system', id: 'admin:init' };

export async function isPlatformAdminInitialized(tx: Pick<typeof db, 'select'> = db): Promise<boolean> {
  const [admin] = await tx.select({ id: users.id }).from(users).where(eq(users.isPlatformAdmin, true)).limit(1);
  if (admin) return true;
  const [initialized] = await tx
    .select({ id: auditLog.id })
    .from(auditLog)
    .where(and(eq(auditLog.action, PLATFORM_ADMIN_INITIALIZED), eq(auditLog.targetType, 'user')))
    .limit(1);
  return Boolean(initialized);
}

export async function isProductionDatabase(demoAdminEmail: string): Promise<boolean> {
  const [admin] = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.isPlatformAdmin, true), ne(users.email, demoAdminEmail)))
    .limit(1);
  if (admin) return true;
  const [initialized] = await db
    .select({ id: auditLog.id })
    .from(auditLog)
    .where(eq(auditLog.action, PLATFORM_ADMIN_INITIALIZED))
    .limit(1);
  return Boolean(initialized);
}

export async function initializePlatformAdmin(rawEmail: string): Promise<{ id: string; email: string; name: string }> {
  const parsed = emailSchema.safeParse(rawEmail);
  if (!parsed.success) throw new DomainError('VALIDATION_FAILED', parsed.error.issues[0]?.message);
  const email = parsed.data;

  return db.transaction(async tx => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${PLATFORM_ADMIN_INITIALIZED}))`);
    if (await isPlatformAdminInitialized(tx)) throw new DomainError('PLATFORM_ADMIN_ALREADY_INITIALIZED');

    const [user] = await tx
      .update(users)
      .set({ isPlatformAdmin: true })
      .where(eq(users.email, email))
      .returning({ id: users.id, email: users.email, name: users.name });
    if (!user) throw new DomainError('USER_NOT_FOUND');

    await audit(tx, {
      actor: operatorActor,
      action: PLATFORM_ADMIN_INITIALIZED,
      targetType: 'user',
      targetId: user.id,
      data: { email: user.email },
    });
    return user;
  });
}
