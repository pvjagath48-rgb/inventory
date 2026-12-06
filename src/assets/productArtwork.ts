const CATEGORY_SILHOUETTES: Record<string, (accent: string, code: string) => string> = {
  'cat-1': (accent, code) => `
    <rect x="110" y="95" width="180" height="110" rx="16" fill="url(#metal)" stroke="${accent}" stroke-width="2"/>
    <circle cx="165" cy="150" r="34" fill="#070907" stroke="#C0C0C0" stroke-width="2"/>
    <circle cx="165" cy="150" r="14" fill="${accent}" opacity="0.85"/>
    <rect x="218" y="120" width="52" height="12" rx="4" fill="${accent}" opacity="0.7"/>
    <rect x="218" y="142" width="52" height="8" rx="4" fill="#858B85" opacity="0.5"/>
    <rect x="218" y="158" width="36" height="8" rx="4" fill="#858B85" opacity="0.35"/>
    <text x="124" y="192" fill="#858B85" font-family="monospace" font-size="10">${code}</text>
  `,
  'cat-2': (accent, code) => `
    <circle cx="200" cy="148" r="64" fill="url(#metal)" stroke="#C0C0C0" stroke-width="2"/>
    <circle cx="200" cy="148" r="42" fill="#060807" stroke="${accent}" stroke-width="2.5"/>
    <circle cx="200" cy="148" r="18" fill="${accent}" opacity="0.25"/>
    <circle cx="200" cy="148" r="6" fill="${accent}"/>
    <text x="172" y="232" fill="#858B85" font-family="monospace" font-size="10">${code}</text>
  `,
  'cat-3': (accent, code) => `
    <polygon points="200,78 282,126 282,188 200,224 118,188 118,126" fill="url(#metal)" stroke="${accent}" stroke-width="2"/>
    <polygon points="200,98 258,132 258,176 200,204 142,176 142,132" fill="#080B09" stroke="#C0C0C0" stroke-opacity="0.4"/>
    <line x1="200" y1="98" x2="200" y2="204" stroke="${accent}" stroke-width="1.5" opacity="0.6"/>
    <text x="174" y="242" fill="#858B85" font-family="monospace" font-size="10">${code}</text>
  `,
  'cat-4': (accent, code) => `
    <rect x="120" y="88" width="160" height="126" rx="12" fill="url(#metal)" stroke="#C0C0C0" stroke-opacity="0.5"/>
    <rect x="136" y="106" width="128" height="72" rx="6" fill="#050705" stroke="${accent}" stroke-width="1.8"/>
    <path d="M150 156 L176 130 L198 148 L224 118 L248 136" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="248" cy="136" r="4" fill="${accent}"/>
    <text x="140" y="198" fill="#858B85" font-family="monospace" font-size="10">${code}</text>
  `,
  'cat-5': (accent, code) => `
    <rect x="140" y="80" width="120" height="140" rx="18" fill="url(#metal)" stroke="${accent}" stroke-width="2"/>
    <rect x="165" y="104" width="70" height="14" rx="4" fill="${accent}" opacity="0.85"/>
    <rect x="165" y="130" width="70" height="14" rx="4" fill="#00A86B" opacity="0.65"/>
    <rect x="165" y="156" width="70" height="14" rx="4" fill="#C0C0C0" opacity="0.35"/>
    <rect x="184" y="68" width="32" height="14" rx="4" fill="#C0C0C0"/>
    <text x="172" y="202" fill="#858B85" font-family="monospace" font-size="10">${code}</text>
  `,
  'cat-6': (accent, code) => `
    <path d="M115 168 L175 104 L265 104 L285 168 Z" fill="url(#metal)" stroke="${accent}" stroke-width="2"/>
    <circle cx="155" cy="172" r="22" fill="#050505" stroke="#C0C0C0" stroke-width="3"/>
    <circle cx="248" cy="172" r="22" fill="#050505" stroke="${accent}" stroke-width="3"/>
    <text x="170" y="220" fill="#858B85" font-family="monospace" font-size="10">${code}</text>
  `,
  'cat-7': (accent, code) => `
    <rect x="108" y="110" width="184" height="86" rx="14" fill="url(#metal)" stroke="#C0C0C0" stroke-opacity="0.5"/>
    <rect x="124" y="124" width="44" height="58" rx="6" fill="${accent}" opacity="0.2" stroke="${accent}"/>
    <rect x="178" y="124" width="98" height="18" rx="4" fill="#050505" stroke="#858B85" stroke-opacity="0.4"/>
    <rect x="178" y="152" width="72" height="10" rx="4" fill="${accent}" opacity="0.8"/>
    <text x="124" y="218" fill="#858B85" font-family="monospace" font-size="10">${code}</text>
  `,
  'cat-8': (accent, code) => `
    <circle cx="200" cy="144" r="54" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="10 6"/>
    <rect x="166" y="110" width="68" height="68" rx="14" fill="url(#metal)" stroke="#C0C0C0" stroke-width="2"/>
    <circle cx="200" cy="144" r="16" fill="${accent}"/>
    <text x="172" y="226" fill="#858B85" font-family="monospace" font-size="10">${code}</text>
  `,
};

export function createProductArtwork(categoryId: string, sku: string, accent = '#B6FF00'): string {
  const draw = CATEGORY_SILHOUETTES[categoryId] ?? CATEGORY_SILHOUETTES['cat-1'];
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280" width="400" height="280">
      <defs>
        <radialGradient id="bgGlow" cx="50%" cy="42%" r="60%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.22"/>
          <stop offset="55%" stop-color="#0A0D0B" stop-opacity="0.96"/>
          <stop offset="100%" stop-color="#050505" stop-opacity="1"/>
        </radialGradient>
        <linearGradient id="metal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#2B312B"/>
          <stop offset="48%" stop-color="#121712"/>
          <stop offset="100%" stop-color="#1F261F"/>
        </linearGradient>
      </defs>
      <rect width="400" height="280" fill="url(#bgGlow)"/>
      <g opacity="0.16" stroke="#B6FF00" stroke-width="0.6">
        <line x1="0" y1="228" x2="400" y2="228"/>
        <line x1="40" y1="0" x2="40" y2="280"/>
        <line x1="360" y1="0" x2="360" y2="280"/>
      </g>
      <ellipse cx="200" cy="228" rx="108" ry="14" fill="${accent}" opacity="0.12"/>
      ${draw(accent, sku)}
      <text x="20" y="28" fill="#858B85" font-family="monospace" font-size="10" letter-spacing="2">NEXUS // SPEC</text>
      <circle cx="372" cy="24" r="4" fill="${accent}"/>
    </svg>
  `.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
