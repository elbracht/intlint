const icons = import.meta.glob<string>(
  '/node_modules/lucide-static/icons/*.svg',
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
);

/**
 * Returns the SVG markup of a Lucide icon (https://lucide.dev/icons) by name,
 * without the license comment so it starts with `<svg`. `size` sets its width
 * and height. Throws for unknown names, so a typo fails the build.
 */
export default function getLucideIcon(name: string, size = '1em'): string {
  const svg = icons[`/node_modules/lucide-static/icons/${name}.svg`];
  if (!svg) {
    throw new Error(`Unknown Lucide icon "${name}"`);
  }
  return svg
    .replace(/<!--.*?-->/s, '')
    .replace('width="24"', `width="${size}"`)
    .replace('height="24"', `height="${size}"`)
    .trim();
}
