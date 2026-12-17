import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

import getLucideIcon from './utils/getLucideIcon.ts';

/**
 * Lets hero actions use Lucide icons. Set `attrs: { data-icon: <name> }` on an
 * action in the frontmatter instead of `icon`, the icon is inlined here.
 */
export const onRequest = defineRouteMiddleware(({ locals }) => {
  const actions = locals.starlightRoute.entry.data.hero?.actions ?? [];
  for (const action of actions) {
    const name = action.attrs?.['data-icon'];
    if (typeof name !== 'string') continue;
    delete action.attrs?.['data-icon'];
    action.icon = { type: 'raw', html: getLucideIcon(name, '1.25rem') };
  }
});
