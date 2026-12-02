// Génère src/lib/icons.ts à partir de Phosphor Icons (MIT, @iconify-json/ph).
// Interface : clé locale → nom Phosphor. Suffixe « ~ » = variante duotone (pictos métier).
const fs = require('fs');
const ph = require('@iconify-json/ph/icons.json');
const MAP = {
  // Interface
  home: 'house', grid: 'squares-four', search: 'magnifying-glass', file: 'file-text', user: 'user', users: 'users-three',
  map: 'map-trifold', pin: 'map-pin', bell: 'bell', calendar: 'calendar-blank', check: 'check', checkCircle: 'check-circle',
  clock: 'clock', alert: 'warning-circle', info: 'info', x: 'x', chevronRight: 'caret-right', chevronLeft: 'caret-left',
  chevronDown: 'caret-down', arrowRight: 'arrow-right', arrowLeft: 'arrow-left', phone: 'phone', mail: 'envelope-simple',
  building: 'bank', wifiOff: 'wifi-slash', download: 'download-simple', upload: 'upload-simple', qr: 'qr-code', menu: 'list',
  logout: 'sign-out', globe: 'globe-simple', phoneMobile: 'device-mobile', card: 'credit-card', star: 'star', layers: 'stack',
  megaphone: 'megaphone', message: 'chat-circle-text', lock: 'lock', eye: 'eye', edit: 'pencil-simple', filter: 'funnel',
  sparkles: 'sparkle', receipt: 'receipt', link: 'link', copy: 'copy', share: 'share-network', plus: 'plus', camera: 'camera',
  locate: 'crosshair', shield: 'shield-check', chart: 'chart-bar', target: 'target', rocket: 'rocket-launch',
  baby: 'baby', rings: 'intersect', cross: 'cross', stamp: 'stamp', hammer: 'hammer', store: 'storefront', coins: 'coins',
  trash: 'trash', truck: 'truck', tree: 'tree', drop: 'drop', bulb: 'lightbulb', road: 'road-horizon', heart: 'heart',
  hand: 'hand-heart', bus: 'bus', scale: 'scales',
  facebook: 'facebook-logo', xsocial: 'x-logo', youtube: 'youtube-logo', whatsapp: 'whatsapp-logo', instagram: 'instagram-logo', tiktok: 'tiktok-logo',
  // Pictos métier (duotone)
  'd-scroll': 'scroll~', 'd-file': 'file-text~', 'd-files': 'files~', 'd-gavel': 'gavel~', 'd-notebook': 'notebook~',
  'd-book': 'book-open-text~', 'd-pencil': 'pencil-line~', 'd-person': 'person~', 'd-baby': 'baby~', 'd-carriage': 'baby-carriage~',
  'd-bans': 'megaphone-simple~', 'd-heart': 'heart~', 'd-rings': 'intersect~', 'd-flower': 'flower-lotus~', 'd-tulip': 'flower-tulip~',
  'd-heartbeat': 'heartbeat~', 'd-house': 'house-line~', 'd-user': 'user~', 'd-userminus': 'user-minus~', 'd-users': 'users-three~',
  'd-family': 'users~', 'd-signature': 'signature~', 'd-stamp': 'stamp~', 'd-id': 'identification-card~', 'd-crane': 'crane-tower~',
  'd-blueprint': 'blueprint~', 'd-hammer': 'hammer~', 'd-ruler': 'ruler~', 'd-seal': 'seal-check~', 'd-parcel': 'map-pin-area~',
  'd-address': 'map-pin-line~', 'd-briefcase': 'briefcase~', 'd-basket': 'basket~', 'd-store': 'storefront~', 'd-signpost': 'signpost~',
  'd-trash': 'trash~', 'd-cone': 'traffic-cone~', 'd-receipt': 'receipt~', 'd-moto': 'motorcycle~', 'd-badge': 'identification-badge~',
  'd-taxi': 'taxi~', 'd-trashs': 'trash-simple~', 'd-truck': 'truck~', 'd-spray': 'spray-bottle~', 'd-knife': 'knife~', 'd-drop': 'drop~',
  'd-bulb': 'lightbulb~', 'd-confetti': 'confetti~', 'd-tent': 'tent~', 'd-door': 'door-open~', 'd-plant': 'plant~', 'd-shovel': 'shovel~',
  'd-car': 'car-profile~', 'd-handcoins': 'hand-coins~', 'd-handheart': 'hand-heart~', 'd-wine': 'wine~', 'd-walk': 'person-simple-walk~',
  'd-umbrella': 'umbrella-simple~', 'd-association': 'users-four~', 'd-calendar': 'calendar-check~', 'd-chat': 'chat-circle-text~',
  'd-folder': 'folder-open~', 'd-coins': 'coins~', 'd-buildings': 'buildings~', 'd-calstar': 'calendar-star~', 'd-bank': 'bank~',
  'd-recycle': 'recycle~', 'd-copy': 'copy~', 'd-qr': 'qr-code~', 'd-map': 'map-trifold~', 'd-megaphone': 'megaphone~',
  'd-warning': 'warning~', 'd-mobile': 'device-mobile~',
};
const SERVER_ONLY = (k) => k.startsWith('d-') || ['facebook', 'xsocial', 'youtube', 'whatsapp', 'instagram', 'tiktok'].includes(k);
const ui = [], metier = [];
for (const [k, v] of Object.entries(MAP)) {
  const duo = v.endsWith('~');
  const name = duo ? v.slice(0, -1) + '-duotone' : v;
  const ic = ph.icons[name];
  if (!ic) throw new Error('Icône introuvable : ' + name);
  const body = ic.body.replace(/ opacity="\.2"/g, ' class="t"').replace(/^<g fill="currentColor">|<\/g>$/g, '');
  (SERVER_ONLY(k) ? metier : ui).push(`  ${JSON.stringify(k)}: ${JSON.stringify(body)},\n`);
}
const head = '// Généré par scripts/build-icons.cjs — Phosphor Icons (MIT). Ne pas modifier à la main.\n';
const a = head + '// Icônes d’interface : embarquées dans les îlots Svelte, donc limitées au nécessaire.\nexport const icons: Record<string, string> = {\n' + ui.join('') + `};

export function render(body: string, size = 22, extra = ''): string {
  return \`<svg xmlns="http://www.w3.org/2000/svg" width="\${size}" height="\${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" \${extra}>\${body}</svg>\`;
}

export function svg(name: string, size = 22, extra = ''): string {
  return render(icons[name] ?? icons.info, size, extra);
}
`;
const b = head + '// Pictos métier (duotone, aplat .t) et logos : rendus côté serveur uniquement.\nimport { icons, render } from \'./icons\';\nexport const metier: Record<string, string> = {\n' + metier.join('') + `};

export function svgAll(name: string, size = 22, extra = ''): string {
  return render(metier[name] ?? icons[name] ?? icons.info, size, extra);
}
`;
fs.writeFileSync('src/lib/icons.ts', a);
fs.writeFileSync('src/lib/icons-metier.ts', b);
console.log('ui', ui.length, (a.length / 1024).toFixed(1) + ' Ko ; métier', metier.length, (b.length / 1024).toFixed(1) + ' Ko');
