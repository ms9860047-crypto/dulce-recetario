import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Genera la web estática de producción en `dist/`.
//   node scripts/export-web.mjs  →  npx expo export --platform web
// Fija EXPO_PUBLIC_BUILD_DAY con el día local para que la "Receta del día"
// prerrenderizada coincida con la que calcula el navegador al hidratar.

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const adsensePublisherId = process.env.EXPO_PUBLIC_ADSENSE_PUBLISHER_ID;

if (adsensePublisherId && !/^pub-\d{16}$/.test(adsensePublisherId)) {
  console.error('EXPO_PUBLIC_ADSENSE_PUBLISHER_ID debe tener el formato pub- seguido de 16 dígitos.');
  process.exit(1);
}

function localDayKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

const dayKey = localDayKey();
const args = ['expo', 'export', '--platform', 'web', ...process.argv.slice(2)];
const isWindows = process.platform === 'win32';

console.log(`Exportando la web estática (día de compilación: ${dayKey})...`);

const result = spawnSync(isWindows ? 'npx.cmd' : 'npx', args, {
  cwd: projectRoot,
  stdio: 'inherit',
  shell: isWindows,
  env: { ...process.env, EXPO_PUBLIC_BUILD_DAY: dayKey },
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

if (result.status === 0 && adsensePublisherId) {
  writeFileSync(
    resolve(projectRoot, 'dist', 'ads.txt'),
    `google.com, ${adsensePublisherId}, DIRECT, f08c47fec0942fa0\n`
  );
}

process.exit(result.status ?? 1);
