import type { ValueTypeOptions } from './valueType.ts';

import createContext from '../mocks/createContext.ts';
import { valueType } from './valueType.ts';

const options: ValueTypeOptions = [
  { keys: 'common.*', type: 'text' },
  { keys: 'app.*', type: 'object', ignore: 'app.metadata' },
];

describe('valueType', () => {
  it('should find no problems if values have their type', () => {
    const context = createContext({
      common: { cancel: 'Cancel' },
      app: { metadata: 'Not checked', book: { title: 'Book' } },
    });

    expect(valueType.check(context, options)).toEqual([]);
  });

  it('should report values with the wrong type', () => {
    const context = createContext({
      common: { errors: { fallback: 'Error' } },
      app: { book: 'Book' },
    });

    expect(valueType.check(context, options)).toEqual([
      { locale: 'en', key: 'common.errors', message: 'Must be a text' },
      { locale: 'en', key: 'app.book', message: 'Must be an object' },
    ]);
  });
});
