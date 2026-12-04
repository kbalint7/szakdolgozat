import '../scripts/load-env';

import { parseArgs } from 'node:util';

import { isDomainError } from '@/lib/errors';
import { initializePlatformAdmin } from '@/lib/services/platform-admin';

import { pool } from './drizzle';

const usage = `Használat: pnpm admin:init --email <cím>

Az első platformadminisztrátor kijelölése (egyszeri, üzemeltetői művelet).
1. Regisztráld a fiókot a webes felületen (/register) a saját jelszavaddal.
2. Futtasd ezt a parancsot a szerveren a fiók e-mail-címével.
Ha már van platformadminisztrátor, vagy az inicializálás egyszer már lefutott, a parancs nem csinál semmit.`;

const messages: Record<string, string> = {
  PLATFORM_ADMIN_ALREADY_INITIALIZED:
    'Az inicializálás le van zárva: már van platformadminisztrátor, vagy a parancs egyszer már lefutott.',
  USER_NOT_FOUND: 'Nincs ilyen e-mail-címmel regisztrált fiók. Előbb regisztrálj a webes felületen.',
};

async function main() {
  const { values } = parseArgs({ options: { email: { type: 'string' }, help: { type: 'boolean', short: 'h' } } });
  if (values.help || !values.email) {
    console.log(usage);
    process.exitCode = values.help ? 0 : 1;
    return;
  }
  try {
    const user = await initializePlatformAdmin(values.email);
    console.log(`Kész: ${user.name} <${user.email}> mostantól platformadminisztrátor. Az inicializálás lezárva.`);
  } catch (error) {
    if (!isDomainError(error)) throw error;
    console.error(messages[error.code] ?? error.message);
    process.exitCode = 1;
  }
}

main()
  .catch(error => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
