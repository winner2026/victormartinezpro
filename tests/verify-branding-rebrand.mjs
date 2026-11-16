import fs from 'fs';
import path from 'path';

console.log('====================================================');
console.log('🧪 VERIFICACIÓN AUTOMATIZADA DE REBRANDING A victormartinezpro');
console.log('====================================================\n');

let testsPassed = 0;
let testsFailed = 0;
const failures = [];

function check(description, condition, details = '') {
  if (condition) {
    testsPassed++;
    console.log(`  ✓ ${description}`);
  } else {
    testsFailed++;
    console.error(`  ✗ ${description} ${details ? `(${details})` : ''}`);
    failures.push({ description, details });
  }
}

const targetFiles = [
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

console.log('--- 1. Verificación de ausencia de "Oratoria Efectiva" y "@oratoria_efectiva" ---');

for (const relPath of targetFiles) {
  const fullPath = path.resolve(relPath);
  check(`Existe archivo ${relPath}`, fs.existsSync(fullPath));

  if (!fs.existsSync(fullPath)) continue;

  const content = fs.readFileSync(fullPath, 'utf8');

  // Check that old branding no longer exists in target files
  const hasOldBrand1 = /Oratoria\s+Efectiva/i.test(content);
  const hasOldBrand2 = /ORATORIA\s*EFECTIVA/.test(content);
  const hasOldHandle = /@oratoria_efectiva/.test(content);
  const hasOldYtUrl = /youtube\.com\/@oratoria_efectiva/.test(content);
  const hasOldSpanned = /Oratoria\s*<span[^>]*>Efectiva<\/span>/i.test(content);

  check(
    `${relPath} no contiene "Oratoria Efectiva" (texto)`,
    !hasOldBrand1,
    'Encontrado Oratoria Efectiva'
  );
  check(
    `${relPath} no contiene "ORATORIA EFECTIVA" (mayúsculas)`,
    !hasOldBrand2,
    'Encontrado ORATORIA EFECTIVA'
  );
  check(
    `${relPath} no contiene "@oratoria_efectiva"`,
    !hasOldHandle,
    'Encontrado @oratoria_efectiva'
  );
  check(
    `${relPath} no contiene URL "youtube.com/@oratoria_efectiva"`,
    !hasOldYtUrl,
    'Encontrado URL antigua de YouTube'
  );
  check(
    `${relPath} no contiene estructura span con "Oratoria...Efectiva"`,
    !hasOldSpanned,
    'Encontrado span con Oratoria Efectiva'
  );
}

console.log('\n--- 2. Verificación de presencia del canal victormartinezpro en puntos clave ---');

// app/layout.tsx
const layoutContent = fs.readFileSync(path.resolve('app/layout.tsx'), 'utf8');
check('app/layout.tsx metadata title contiene victormartinezpro', layoutContent.includes('victormartinezpro | Entrenamiento vocal'));

// app/page.tsx
const homeContent = fs.readFileSync(path.resolve('app/page.tsx'), 'utf8');
check('app/page.tsx contiene badge con victormartinezpro', homeContent.includes('Víctor Martínez <span className="text-amber-400 font-bold">· victormartinezpro</span>'));
check('app/page.tsx hero button enlaza a https://www.youtube.com/@victormartinezpro', homeContent.includes('href="https://www.youtube.com/@victormartinezpro"'));
check('app/page.tsx sección mentor contiene "Fundador de victormartinezpro"', homeContent.includes('Fundador de victormartinezpro'));
check('app/page.tsx sección YouTube contiene "@victormartinezpro"', homeContent.includes('@victormartinezpro'));
check('app/page.tsx footer contiene brand "victormartinezpro"', homeContent.includes('<span className="font-black text-white text-sm tracking-tight">victormartinezpro</span>'));

// app/productos/page.tsx
const prodContent = fs.readFileSync(path.resolve('app/productos/page.tsx'), 'utf8');
check('app/productos/page.tsx title contiene victormartinezpro', prodContent.includes('title: "Productos y Entrenamiento | victormartinezpro"'));
check('app/productos/page.tsx header contiene logo victor<span...martinezpro', prodContent.includes('victor<span className="text-amber-500">martinezpro</span>'));
check('app/productos/page.tsx footer contiene victormartinezpro', prodContent.includes('victormartinezpro. Todos los derechos reservados.'));

// app/protocolo-de-respuestas-inteligentes/page.tsx
const protocoloContent = fs.readFileSync(path.resolve('app/protocolo-de-respuestas-inteligentes/page.tsx'), 'utf8');
check('Protocolo page header contiene logo victor<span...martinezpro', protocoloContent.includes('victor<span className="text-amber-400">martinezpro</span>'));
check('Protocolo page bio contiene @victormartinezpro', protocoloContent.includes('@victormartinezpro'));
check('Protocolo page footer contiene victormartinezpro', protocoloContent.includes('victormartinezpro. Todos los derechos reservados.'));

// app/sin_miedo_a_hablar/page.tsx
const sinMiedoContent = fs.readFileSync(path.resolve('app/sin_miedo_a_hablar/page.tsx'), 'utf8');
check('Sin Miedo page title contiene victormartinezpro', sinMiedoContent.includes("title: 'Sin Miedo a Hablar - victormartinezpro'"));
check('Sin Miedo page canal handle contiene @victormartinezpro', sinMiedoContent.includes('@victormartinezpro'));
check('Sin Miedo page certificado contiene victormartinezpro', sinMiedoContent.includes('aprendizaje con victormartinezpro.'));

// src/components/NavigationBar.tsx
const navContent = fs.readFileSync(path.resolve('src/components/NavigationBar.tsx'), 'utf8');
check('NavigationBar header contiene victor<span...martinezpro', navContent.includes('victor<span className="text-brand-orange">martinezpro</span>'));

// app/auth/login/page.tsx
const loginContent = fs.readFileSync(path.resolve('app/auth/login/page.tsx'), 'utf8');
check('Login page title contiene victormartinezpro', loginContent.includes('victormartinezpro'));
check('Login page footer contiene victormartinezpro', loginContent.includes('&copy; {new Date().getFullYear()} victormartinezpro'));

// app/vocalgym/page.tsx
const gymContent = fs.readFileSync(path.resolve('app/vocalgym/page.tsx'), 'utf8');
check('VocalGym header contiene victor<span...martinezpro', gymContent.includes('victor<span className="text-amber-400">martinezpro</span>'));
check('VocalGym bio card contiene victormartinezpro', gymContent.includes('<h4 className="font-bold text-base text-white">victormartinezpro</h4>'));

// app/regalos/page.tsx
const regalosContent = fs.readFileSync(path.resolve('app/regalos/page.tsx'), 'utf8');
check('Regalos page header contiene victor<span...martinezpro', regalosContent.includes('victor<span className="text-amber-400">martinezpro</span>'));
check('Regalos page footer contiene victormartinezpro', regalosContent.includes('© {new Date().getFullYear()} victormartinezpro'));

console.log('\n====================================================');
console.log(`TOTAL PRUEBAS: ${testsPassed + testsFailed}`);
console.log(`PRUEBAS EXITOSAS: ${testsPassed}`);
console.log(`PRUEBAS FALLIDAS: ${testsFailed}`);
console.log('====================================================');

if (testsFailed > 0) {
  process.exit(1);
} else {
  console.log('🚀 TODAS LAS PRUEBAS DE REBRANDING PASARON AL 100%');
  process.exit(0);
}
