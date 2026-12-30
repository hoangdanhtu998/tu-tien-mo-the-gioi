// Sect logos, drawn in code (SVG). One emblem per sect, all on the same 120 x 120 frame.
// Colours come from the sect's accent. No downloaded images.
const L = (c) => `stroke="${c}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"`;

const DRAW = {
  // an upright calligraphy brush-sword rising through sweeping ink-cloud peaks (Mặc Vân Kiếm Các)
  'mac-van-cac': (c) => `<path d="M60 14 L67 42 L60 102 L53 42 Z" ${L(c)}/><path d="M44 46 L76 46" ${L(c)}/><path d="M18 86 Q34 62 50 78 Q60 66 70 78 Q86 62 102 86" ${L(c)}/><path d="M24 98 Q60 84 96 98" ${L(c)}/>`,
  // a valley between two peaks, with a leaf above
  'hoang-phong-coc': (c) => `<path d="M14 92 L44 52 L60 70 L80 44 L106 92 Z" ${L(c)}/><path d="M60 26 C70 20 80 26 82 36 C72 40 62 36 60 26 Z" ${L(c)}/><path d="M60 26 L72 34" ${L(c)}/>`,
  // three waves inside a ring
  'thanh-hu-mon': (c) => `<circle cx="60" cy="60" r="44" ${L(c)}/><path d="M26 52 Q36 44 46 52 T66 52 T86 52 T100 52" ${L(c)}/><path d="M28 68 Q38 60 48 68 T68 68 T88 68 T100 68" ${L(c)}/>`,
  // two swords crossed, with a guard
  'cu-kiem-mon': (c) => `<path d="M30 30 L90 90" ${L(c)}/><path d="M90 30 L30 90" ${L(c)}/><path d="M40 82 L50 92 M80 82 L70 92" ${L(c)}/><path d="M24 96 L36 96 M84 96 L96 96" ${L(c)}/>`,
  // a blade with flame tongues
  'hoa-dao-o': (c) => `<path d="M60 16 L72 70 L60 84 L48 70 Z" ${L(c)}/><path d="M60 84 L60 104" ${L(c)}/><path d="M36 58 C40 48 34 40 42 30 C44 42 48 44 48 56" ${L(c)}/><path d="M84 58 C80 48 86 40 78 30 C76 42 72 44 72 56" ${L(c)}/>`,
  // a figure on strings from a cross bar
  'ngu-linh-tong': (c) => `<path d="M22 26 L98 26" ${L(c)}/><path d="M40 26 L40 46 M60 26 L60 40 M80 26 L80 46" ${L(c)}/><circle cx="60" cy="58" r="8" ${L(c)}/><path d="M52 68 L48 98 M68 68 L72 98 M54 70 L60 90 L66 70" ${L(c)}/>`,
  // a crescent moon behind a veil
  'yem-nguyet-tong': (c) => `<path d="M70 22 A38 38 0 1 0 98 80 A30 30 0 1 1 70 22 Z" ${L(c)}/><path d="M22 92 Q40 78 58 92 T94 92" ${L(c)}/><path d="M26 104 Q44 90 62 104 T98 104" ${L(c)}/>`,
  // a gate arch between two towers
  'thien-khuyet-bao': (c) => `<path d="M24 100 L24 46 L36 46 L36 30 L48 30 L48 46 L72 46 L72 30 L84 30 L84 46 L96 46 L96 100 Z" ${L(c)}/><path d="M50 100 L50 72 Q60 60 70 72 L70 100" ${L(c)}/>`,
  // seven points on an arc
  'that-huyen-mon': (c) => `<path d="M18 80 Q60 14 102 80" ${L(c)}/>${[0, 1, 2, 3, 4, 5, 6].map((i) => { const t = i / 6, x = 18 + 84 * t, y = 80 - 66 * 4 * t * (1 - t); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="${c}"/>`; }).join('')}<path d="M20 98 L100 98" ${L(c)}/>`,
  // a ring of flame over an inverted triangle
  'ma-diem-mon': (c) => `<circle cx="60" cy="60" r="42" ${L(c)}/><path d="M60 34 L82 76 L38 76 Z" ${L(c)}/><path d="M60 44 C64 52 56 56 60 66" ${L(c)}/>`,
  // a star with a cross
  'thien-sat-tong': (c) => `<path d="M60 14 L70 46 L104 46 L76 66 L86 98 L60 78 L34 98 L44 66 L16 46 L50 46 Z" ${L(c)}/><path d="M60 40 L60 80 M44 60 L76 60" ${L(c)}/>`,
  // a drop of blood
  'huyet-sat-tong': (c) => `<path d="M60 18 C78 44 88 60 88 74 A28 28 0 0 1 32 74 C32 60 42 44 60 18 Z" ${L(c)}/><path d="M50 72 C50 80 54 86 60 86" ${L(c)}/>`,
  // a hanging lantern with a wisp below
  'quy-linh-mon': (c) => `<path d="M60 14 L60 26" ${L(c)}/><path d="M44 26 L76 26 L82 62 L38 62 Z" ${L(c)}/><path d="M44 40 L76 40 M42 52 L78 52" ${L(c)}/><path d="M60 62 C48 74 72 86 60 98 C54 104 60 108 66 104" ${L(c)}/>`,
  // a staff and a bowl for the free cultivator
  'tan-tu': (c) => `<circle cx="60" cy="60" r="42" ${L(c)}/><path d="M60 22 L60 98" ${L(c)}/><path d="M48 46 L60 56 L72 46" ${L(c)}/>`,
};

// Returns the SVG markup for a sect's logo. Unknown ids get a plain ring.
export function logoSvg(id, color = '#d8b877') {
  const draw = DRAW[id] ?? ((c) => `<circle cx="60" cy="60" r="40" ${L(c)}/>`);
  return `<svg viewBox="0 0 120 120" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${draw(color)}</svg>`;
}
