import createContext from '../mocks/createContext.ts';
import { valueEmpty } from './valueEmpty.ts';

const options = { ignore: ['**.imageAlt'] };

describe('valueEmpty', () => {
  it('should find no problems if only ignored keys are empty', () => {
    const context = createContext({
      app: { title: 'Title', card: { imageAlt: '' } },
    });

    expect(valueEmpty.check(context, options)).toEqual([]);
  });

  it('should report empty texts that are not ignored', () => {
    const context = createContext({
      app: { title: '', description: ' ', card: { imageAlt: '' } },
    });

    expect(valueEmpty.check(context, options)).toEqual([
      { locale: 'en', key: 'app.title', message: 'Empty text' },
      { locale: 'en', key: 'app.description', message: 'Empty text' },
    ]);
  });

  it('should accept a single pattern in ignore', () => {
    const context = createContext({ app: { title: '', imageAlt: '' } });

    expect(valueEmpty.check(context, { ignore: '**.imageAlt' })).toEqual([
      { locale: 'en', key: 'app.title', message: 'Empty text' },
    ]);
  });

  it('should validate the options', () => {
    expect(valueEmpty.validate?.(options)).toBeUndefined();
    expect(valueEmpty.validate?.({ ignore: '**.alt' })).toBeUndefined();
    expect(valueEmpty.validate?.(true)).toBe(
      'options must be an object, use {} for no exceptions',
    );
    expect(valueEmpty.validate?.({ ignore: [1] })).toBe(
      'ignore must be a pattern or an array of patterns',
    );
  });
});
