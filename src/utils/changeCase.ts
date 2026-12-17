/** A way to write a name that consists of several words. */
export type NameCase = 'camel' | 'pascal' | 'kebab' | 'snake';

/**
 * Writes a name in another case. The name is split into words at `-`, `_`,
 * spaces and changes from lower to upper case. A run of capitals is one
 * word, digits stay with the word before them.
 *
 * @example
 * changeCase('sign-in', 'camel'); // 'signIn'
 * changeCase('SignIn', 'kebab'); // 'sign-in'
 * changeCase('URLButton', 'snake'); // 'url_button'
 */
export default function changeCase(name: string, nameCase: NameCase): string {
  const words = splitWords(name);

  switch (nameCase) {
    case 'camel':
      return words
        .map((word, index) =>
          index === 0 ? word.toLowerCase() : capitalize(word),
        )
        .join('');
    case 'pascal':
      return words.map(capitalize).join('');
    case 'kebab':
      return words.join('-').toLowerCase();
    case 'snake':
      return words.join('_').toLowerCase();
  }
}

function splitWords(name: string): string[] {
  return name
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[-_\s]+/)
    .filter(Boolean);
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}
