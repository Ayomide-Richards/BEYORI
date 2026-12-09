/**
 * BEYORI WCAG AA Contrast Audit Script
 * Mathematically verifies all brand, interface, and functional colour combinations
 * against WCAG 2.1 AA thresholds (4.5:1 normal text, 3.0:1 large text / UI).
 */

function hexToRgb(hex) {
  const clean = hex.replace('#', '').trim();
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const channels = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const checks = [
  // Core interface roles
  { name: 'Main text (Deep Forest) on Soft Chalk', fg: '#151D1A', bg: '#F7F7F2', min: 4.5 },
  { name: 'Main text (Deep Forest) on White card', fg: '#151D1A', bg: '#FFFFFF', min: 4.5 },
  { name: 'Main text (Deep Forest) on Mist surface', fg: '#151D1A', bg: '#E8EBE5', min: 4.5 },
  { name: 'Primary button (Soft Chalk on Deep Forest)', fg: '#F7F7F2', bg: '#151D1A', min: 4.5 },
  { name: 'Accent button (Deep Forest on Electric Lime)', fg: '#151D1A', bg: '#D8F36A', min: 4.5 },
  { name: 'Muted text (#647067) on White card', fg: '#647067', bg: '#FFFFFF', min: 4.5 },
  { name: 'Muted text (#647067) on Soft Chalk', fg: '#647067', bg: '#F7F7F2', min: 4.5 },
  { name: 'Muted text on Mist (#4F5B53 on Mist)', fg: '#4F5B53', bg: '#E8EBE5', min: 4.5 },
  { name: 'Muted text on Dark (#B8C4BC on Deep Forest)', fg: '#B8C4BC', bg: '#151D1A', min: 4.5 },
  { name: 'Electric Lime highlight on Deep Forest', fg: '#D8F36A', bg: '#151D1A', min: 4.5 },

  // Selective brand accents (paired with Deep Forest text)
  { name: 'Deep Forest text on Sage badge', fg: '#151D1A', bg: '#8DAD9B', min: 4.5 },
  { name: 'Deep Forest text on Soft Sage surface', fg: '#151D1A', bg: '#DCE8E1', min: 4.5 },
  { name: 'Deep Forest text on Warm Tangerine badge', fg: '#151D1A', bg: '#F2A65A', min: 4.5 },
  { name: 'Deep Forest text on Soft Tangerine surface', fg: '#151D1A', bg: '#FBE6CE', min: 4.5 },

  // Functional colours on White, Soft Chalk, and tinted surfaces
  { name: 'Success (#207A52) on White', fg: '#207A52', bg: '#FFFFFF', min: 4.5 },
  { name: 'Success (#207A52) on Soft Chalk', fg: '#207A52', bg: '#F7F7F2', min: 4.5 },
  { name: 'Success (#207A52) on Success surface', fg: '#207A52', bg: '#EAF6F0', min: 4.5 },
  { name: 'Warning (#8A5600) on White', fg: '#8A5600', bg: '#FFFFFF', min: 4.5 },
  { name: 'Warning (#8A5600) on Soft Chalk', fg: '#8A5600', bg: '#F7F7F2', min: 4.5 },
  { name: 'Warning (#8A5600) on Warning surface', fg: '#8A5600', bg: '#FCF4E6', min: 4.5 },
  { name: 'Error (#B42318) on White', fg: '#B42318', bg: '#FFFFFF', min: 4.5 },
  { name: 'Error (#B42318) on Soft Chalk', fg: '#B42318', bg: '#F7F7F2', min: 4.5 },
  { name: 'Error (#B42318) on Error surface', fg: '#B42318', bg: '#FDEEEC', min: 4.5 },
  { name: 'Error button (Soft Chalk on #B42318)', fg: '#F7F7F2', bg: '#B42318', min: 4.5 },
  { name: 'Info (#176B87) on White', fg: '#176B87', bg: '#FFFFFF', min: 4.5 },
  { name: 'Info (#176B87) on Soft Chalk', fg: '#176B87', bg: '#F7F7F2', min: 4.5 },
  { name: 'Info (#176B87) on Info surface', fg: '#176B87', bg: '#EAF4F8', min: 4.5 },
];

// Advisory checks (intentionally documented as DO NOT USE for small text)
const disallowed = [
  { name: 'DISALLOWED: Sage text on Soft Chalk', fg: '#8DAD9B', bg: '#F7F7F2' },
  { name: 'DISALLOWED: Warm Tangerine text on Soft Chalk', fg: '#F2A65A', bg: '#F7F7F2' },
  { name: 'DISALLOWED: Electric Lime text on White', fg: '#D8F36A', bg: '#FFFFFF' },
  { name: 'CAUTION: Muted #647067 on Mist #E8EBE5 (use #4F5B53 on Mist)', fg: '#647067', bg: '#E8EBE5' },
];

let failures = 0;

console.log('\nBEYORI WCAG 2.1 AA Contrast Audit\n' + '='.repeat(68));
for (const item of checks) {
  const ratio = contrastRatio(item.fg, item.bg);
  const pass = ratio >= item.min;
  const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : 'FAIL';
  if (!pass) failures++;
  console.log(
    `${pass ? 'PASS' : 'FAIL'} | ${ratio.toFixed(2).padStart(5)}:1 (${grade.padEnd(8)}) | ${item.name} [${item.fg} on ${item.bg}]`
  );
}

console.log('\nDocumented Low-Contrast Guardrails (Restricted from Small Text)\n' + '-'.repeat(68));
for (const item of disallowed) {
  const ratio = contrastRatio(item.fg, item.bg);
  console.log(`NOTE | ${ratio.toFixed(2).padStart(5)}:1            | ${item.name} [${item.fg} on ${item.bg}]`);
}

if (failures > 0) {
  console.error(`\nContrast audit failed with ${failures} violation(s).`);
  process.exit(1);
}
console.log(`\nAll ${checks.length} approved BEYORI colour pairings pass WCAG 2.1 AA.\n`);
