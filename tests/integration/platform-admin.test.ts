import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';

import { db } from '@/db/drizzle';
import { auditLog, users } from '@/db/schema';
import { auth } from '@/lib/auth/auth';
import {
  initializePlatformAdmin,
  isPlatformAdminInitialized,
  isProductionDatabase,
  PLATFORM_ADMIN_INITIALIZED,
} from '@/lib/services/platform-admin';

import { createUser } from './fixtures';

const DEMO_ADMIN = 'admin@licenckezelo.test';

async function platformAdmins() {
  return db.select({ id: users.id }).from(users).where(eq(users.isPlatformAdmin, true));
}

describe('NFR-SEC-6: the first platform admin comes from the operator, not from sign-up', () => {
  it('public sign-up never grants the platform admin role, not even to the first account', async () => {
    const attempt = auth.api.signUpEmail({
      body: { name: 'Első Regisztráló', email: 'elso@example.test', password: 'Jelszo123', isPlatformAdmin: true },
    } as Parameters<typeof auth.api.signUpEmail>[0]);
    await attempt.catch(() => undefined);
    expect(await platformAdmins()).toEqual([]);

    await auth.api.signUpEmail({
      body: { name: 'Második Regisztráló', email: 'masodik@example.test', password: 'Jelszo123' },
    });
    expect(await platformAdmins()).toEqual([]);
    expect(await isPlatformAdminInitialized()).toBe(false);
  });

  it('admin:init promotes a registered user once, audits it, then stays locked', async () => {
    const first = await createUser('Üzemeltető');
    const second = await createUser('Valaki Más');

    const promoted = await initializePlatformAdmin(`  ${first.email.toUpperCase()} `);
    expect(promoted.id).toBe(first.id);
    expect(await platformAdmins()).toEqual([{ id: first.id }]);
    const entries = await db.select().from(auditLog).where(eq(auditLog.action, PLATFORM_ADMIN_INITIALIZED));
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ actorType: 'system', actorId: 'admin:init', targetId: first.id });

    await expect(initializePlatformAdmin(second.email)).rejects.toMatchObject({
      code: 'PLATFORM_ADMIN_ALREADY_INITIALIZED',
    });

    await db.update(users).set({ isPlatformAdmin: false }).where(eq(users.id, first.id));
    await expect(initializePlatformAdmin(second.email)).rejects.toMatchObject({
      code: 'PLATFORM_ADMIN_ALREADY_INITIALIZED',
    });
    expect(await platformAdmins()).toEqual([]);
  });

  it('concurrent runs make exactly one admin (20 rounds × 5 parallel runs)', async () => {
    const candidates = await Promise.all([1, 2, 3, 4, 5].map(i => createUser(`Jelölt ${i}`)));
    for (let round = 0; round < 20; round++) {
      await db.delete(auditLog).where(eq(auditLog.action, PLATFORM_ADMIN_INITIALIZED));
      await db.update(users).set({ isPlatformAdmin: false });
      const results = await Promise.allSettled(candidates.map(c => initializePlatformAdmin(c.email)));
      expect(
        results.filter(r => r.status === 'fulfilled'),
        `round ${round}`,
      ).toHaveLength(1);
      expect(await platformAdmins(), `round ${round}`).toHaveLength(1);
    }
  });

  it('an unknown or invalid e-mail changes nothing and keeps the command available', async () => {
    await expect(initializePlatformAdmin('nincs.ilyen@example.test')).rejects.toMatchObject({ code: 'USER_NOT_FOUND' });
    await expect(initializePlatformAdmin('nem-email')).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    expect(await platformAdmins()).toEqual([]);
    expect(await isPlatformAdminInitialized()).toBe(false);
  });

  it('the demo seed is refused on a production database', async () => {
    expect(await isProductionDatabase(DEMO_ADMIN)).toBe(false);

    const demoAdmin = await createUser('Demo Admin');
    await db.update(users).set({ email: DEMO_ADMIN, isPlatformAdmin: true }).where(eq(users.id, demoAdmin.id));
    expect(await isProductionDatabase(DEMO_ADMIN)).toBe(false);
    expect(await isPlatformAdminInitialized()).toBe(true);

    await db.update(users).set({ isPlatformAdmin: false }).where(eq(users.id, demoAdmin.id));
    const operator = await createUser('Üzemeltető');
    await initializePlatformAdmin(operator.email);
    expect(await isProductionDatabase(DEMO_ADMIN)).toBe(true);
  });
});
