// @ts-check
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://elbracht.github.io',
  base: '/intlint',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'intlint',
      description:
        'Zero-dependency linter for ICU message files: key structure, values, ICU syntax and locale sync.',
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/elbracht/intlint',
        },
      ],
      editLink: {
        baseUrl: 'https://github.com/elbracht/intlint/edit/main/docs/',
      },
      lastUpdated: true,
      customCss: ['./src/styles/custom.css'],
      sidebar: [
        {
          label: 'Start here',
          items: [
            { label: 'Introduction', slug: 'introduction' },
            { label: 'Getting started', slug: 'getting-started' },
            { label: 'Configuration', slug: 'configuration' },
            { label: 'CLI', slug: 'cli' },
          ],
        },
        {
          label: 'Guides',
          items: [
            { label: 'GitHub Actions', slug: 'guides/github-actions' },
            { label: 'next-intl', slug: 'guides/next-intl' },
          ],
        },
        {
          label: 'Rules',
          items: [
            { label: 'Overview', slug: 'rules' },
            {
              label: 'Keys',
              items: [
                'rules/key-order',
                'rules/key-allowed',
                'rules/key-path',
                'rules/key-suffix',
              ],
            },
            {
              label: 'Values',
              items: [
                'rules/value-type',
                'rules/value-empty',
                'rules/value-pattern',
              ],
            },
            {
              label: 'ICU',
              items: ['rules/icu-syntax', 'rules/icu-args'],
            },
            {
              label: 'Locales',
              items: ['rules/locale-sync', 'rules/locale-untranslated'],
            },
          ],
        },
      ],
    }),
  ],
});
