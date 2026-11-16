import fs from 'fs';
import path from 'path';

const filesToUpdate = [
  'app/layout.tsx',
  'app/page.tsx',
  'app/productos/page.tsx',
  'app/protocolo-de-respuestas-inteligentes/page.tsx',
  'app/auth/login/page.tsx',
  'app/gracias/page.tsx',
  'app/regalos/page.tsx',
  'app/sin_miedo_a_hablar/page.tsx',
  'app/sin_miedo_a_hablar/page.old.tsx',
  'app/vocalgym/page.tsx',
  'app/voz_efectiva/page.tsx',
  'app/waitlist/page.tsx',
  'src/components/NavigationBar.tsx',
  'app/(marketing)/page.backup.tsx',
  'app/api/cron/send-reminders/route.ts',
  'app/api/send-email/route.ts',
  'src/lib/referrals/referralSystem.ts',
  'src/lib/streaks/streakSystem.ts'
];

let totalChanges = 0;

for (const relPath of filesToUpdate) {
  const fullPath = path.resolve(relPath);
  if (!fs.existsSync(fullPath)) {
    console.log(`⚠️ Archivo no encontrado: ${relPath}`);
    continue;
  }

  let content = fs.readFileSync(fullPath, 'utf8');
  const original = content;

  // 1. YouTube handle and links
  content = content.replace(/https:\/\/www\.youtube\.com\/@oratoria_efectiva/g, 'https://www.youtube.com/@victormartinezpro');
  content = content.replace(/@oratoria_efectiva/g, '@victormartinezpro');

  // 2. Styled spans for logos/headers
  // e.g. ORATORIA<span className="text-amber-500">EFECTIVA</span> or ORATORIA <span ...>EFECTIVA</span>
  content = content.replace(/ORATORIA\s*<span className=(["'][^"']+["'])>EFECTIVA<\/span>/g, 'victor<span className=$1>martinezpro</span>');
  content = content.replace(/Oratoria\s*<span className=(["'][^"']+["'])>Efectiva<\/span>/g, 'victor<span className=$1>martinezpro</span>');

  // 3. Header badge in app/page.tsx
  // Víctor Martínez <span className="text-amber-400 font-bold">· Oratoria Efectiva</span>
  content = content.replace(/·\s*Oratoria Efectiva/g, '· victormartinezpro');

  // 4. Mentorship / founder credits
  // Fundador de Oratoria Efectiva -> Fundador de victormartinezpro
  content = content.replace(/Fundador de Oratoria Efectiva/g, 'Fundador de victormartinezpro');
  content = content.replace(/Fundador de <strong className="text-white">Oratoria Efectiva<\/strong>/g, 'Fundador de <strong className="text-white">victormartinezpro</strong>');

  // 5. Uppercase brand name
  content = content.replace(/ORATORIA EFECTIVA/g, 'victormartinezpro');

  // 6. Title and normal text brand name
  content = content.replace(/Oratoria Efectiva/g, 'victormartinezpro');

  if (content !== original) {
    fs.writeFileSync(fullPath, content, 'utf8');
    totalChanges++;
    console.log(`✅ Actualizado: ${relPath}`);
  } else {
    console.log(`ℹ️ Sin modificaciones requeridas: ${relPath}`);
  }
}

console.log(`\nRebranding completado. Archivos modificados: ${totalChanges}/${filesToUpdate.length}`);
