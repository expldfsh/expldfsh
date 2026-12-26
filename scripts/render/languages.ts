/** Static pixel art for the Neovim buffer. Coordinates are whole SVG pixels, with
 * (0, 0) at the top left of each 20px-high sprite. The parent SVG uses crispEdges. */
import { cols, type Line } from '../lib/markdown.ts';
import { esc } from '../lib/svg.ts';

const ink = (color: string, d: string) => `<path fill="${color}" d="${d}"/>`;

function snake(base: string, light: string, shade: string) {
  return ink(base, 'M7 0H13V1H14V2H15V7H14V8H13V9H7V10H6V11H5V14H2V13H1V12H0V8H1V7H2V6H10V5H5V2H6V1H7Z')
    + ink(light, 'M7 0H13V1H7ZM6 1H7V2H6ZM5 2H6V4H5ZM2 6H9V7H2ZM1 7H2V8H1Z')
    + ink(shade, 'M14 3H15V7H14V8H13V9H7V8H12V7H13V6H14ZM2 12H4V10H5V14H2V13H1V12Z')
    + ink('#222436', 'M7 2H9V4H7Z');
}

const python = snake('#51a2ff', '#a1e4ff', '#3863cf')
  + `<g transform="rotate(180 10 10)">${snake('#ffcc46', '#e79532', '#fff194')}</g>`;

// Periwinkle C and cobalt C++ have different silhouettes inside the hexagon.
const c = ink('#8f86ef', 'M9 0H11V1H13V2H15V3H17V4H19V16H17V17H15V18H13V19H11V20H9V19H7V18H5V17H3V16H1V4H3V3H5V2H7V1H9Z')
  + ink('#c8bcff', 'M9 0H11V1H9V2H7V3H5V4H3V5H2V10H1V4H3V3H5V2H7V1H9Z')
  + ink('#6556cc', 'M19 5V16H17V17H15V18H13V19H11V20H9V19H7V18H5V17H3V16H1V12H3V13H5V14H7V15H11V14H13V13H15V12H17V6H18V5Z')
  + ink('#f5f1ff', 'M8 4H13V5H15V7H12V6H9V7H8V8H7V12H8V13H9V14H12V13H15V15H13V16H8V15H6V14H5V12H4V8H5V6H6V5H8Z');

const cpp = ink('#347fe7', 'M10 0H14V1H16V2H18V3H20V4H22V5H24V15H22V16H20V17H18V18H16V19H14V20H10V19H8V18H6V17H4V16H2V15H0V5H2V4H4V3H6V2H8V1H10Z')
  + ink('#81c6ff', 'M10 0H14V1H16V2H10V3H7V4H5V5H3V6H1V10H0V5H2V4H4V3H6V2H8V1H10Z')
  + ink('#2554bd', 'M24 5V15H22V16H20V17H18V18H16V19H14V20H10V19H8V18H6V17H4V16H2V15H0V14H3V13H6V12H9V10H11V9H14V8H17V7H20V6H22V5Z')
  + ink('#f4fcff', 'M7 4H12V5H14V6H11V7H10V6H8V7H7V8H6V12H7V13H8V14H10V13H11V14H14V15H12V16H7V15H5V14H4V12H3V8H4V6H5V5H7Z'
    + 'M12 7H14V9H16V11H14V13H12V11H10V9H12ZM19 7H21V9H23V11H21V13H19V11H17V9H19Z');

const go = ink('#49d5ee', 'M3 6H7V8H3ZM0 9H6V11H0ZM2 12H6V14H2Z'
    + 'M11 4H17V5H19V8H16V7H12V8H11V9H10V12H11V13H15V11H13V9H19V13H18V15H16V16H10V15H8V14H7V9H8V7H9V5H11Z'
    + 'M24 4H30V5H31V6H32V11H31V13H30V14H29V15H27V16H22V15H21V14H20V9H21V7H22V6H23V5H24Z'
    + 'M25 7V8H24V10H23V12H24V13H27V12H28V11H29V8H28V7Z')
  + ink('#a1f6ff', 'M11 4H17V5H11ZM24 4H30V5H24ZM3 6H7V7H3Z')
  + ink('#2097c8', 'M10 15H16V16H10ZM22 15H27V16H22ZM0 10H5V11H0Z');

const java = ink('#ff886d', 'M10 0H13V1H12V2H11V3H10V5H11V7H9V6H8V5H7V3H8V2H9V1H10ZM14 3H16V4H15V5H14V7H12V5H13V4H14Z')
  + ink('#ffd19c', 'M10 0H12V1H10ZM8 2H10V3H8ZM14 3H16V4H14Z')
  + ink('#889fed', 'M2 8H18V9H19V10H20V13H19V14H18V15H15V16H13V17H6V16H4V15H3V12H2ZM16 10V13H18V10ZM0 17H3V18H16V17H19V19H16V20H3V19H0Z')
  + ink('#d4e5ff', 'M2 8H17V9H2ZM3 10H5V13H6V15H4V13H3ZM16 9H18V10H16ZM1 17H3V18H1ZM3 18H16V19H3Z')
  + ink('#5766bb', 'M13 11H16V14H15V16H13V17H6V16H11V15H12V14H13ZM5 9H14V10H5Z');

const tier = ink('#50d9ba', 'M1 2H19V6H18V7H16V8H13V9H7V8H4V7H2V6H1Z')
  + ink('#27989e', 'M16 3H19V6H18V7H16V8H13V9H7V8H12V7H15V6H16Z')
  + ink('#a4f8d7', 'M3 3H5V7H3ZM6 5H7V7H6Z');
const sql = [11, 6, 1].map(y => `<g transform="translate(0 ${y})">${tier}` +
    ink('#23536c', 'M1 1H19V3H18V4H16V5H13V6H7V5H4V4H2V3H1Z') + '</g>').join('')
  + ink('#80efd2', 'M7 0H13V1H16V2H18V3H19V4H16V5H13V6H7V5H4V4H1V3H2V2H4V1H7Z')
  + ink('#ceffe7', 'M7 0H13V1H7ZM4 1H7V2H4ZM3 2H5V3H3Z');

const icons = new Map<string, [number, string]>([
  ['Python', [20, python]], ['C', [20, c]], ['Go', [32, go]],
  ['C++', [24, cpp]], ['Java', [20, java]], ['SQL', [20, sql]],
]);

/** Keep the Markdown as the source of truth for order, alt text and fallback.
 * If the user adds an unknown language or the row is too wide, show the full list as text. */
export function languageStrip(line: Line, textX: number, charW: number, right: number) {
  const label = line.slice(0, -1);
  const title = label.at(-1);
  const list = line.at(-1);
  if (line[0]?.style !== 'listMarker' || title?.style !== 'bold' || title.text !== 'Languages:' || list?.style !== 'text') return;
  const names = list.text.split('·').map(s => s.trim());
  const start = Math.round(textX + cols(label.map(s => s.text).join('')) * charW) + 24;
  const shapes: string[] = [];
  for (const [i, name] of names.entries()) {
    const icon = icons.get(name);
    if (!icon) return;
    const [width, paths] = icon;
    const x = start + i * 38 - width / 2;
    if (x + width > right) return;
    shapes.push(`<g transform="translate(${x} 0)"><title>${esc(name)}</title>${paths}</g>`);
  }
  return { label, draw: (y: number) => `<g transform="translate(0 ${y - 10})">${shapes.join('')}</g>` };
}
