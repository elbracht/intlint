import createContext from '../mocks/createContext.ts';
import { valueEmpty } from './valueEmpty.ts';

const options = { allow: ['**.imageAlt'] };

describe('valueEmpty', () => {
  it('should find no problems if only allowed keys are empty', () => {
    const context = createContext({
      app: { title: 'Title', card: { imageAlt: '' } },
    });

    expect(valueEmpty.check(context, options)).toEqual([]);
  });

  it('should report empty texts that are not allowed', () => {
    const context = createContext({
      app: { title: '', description: ' ', card: { imageAlt: '' } },
    });

    expect(valueEmpty.check(context, options)).toEqual([
      { locale: 'en', key: 'app.title', message: 'Empty text' },
      { locale: 'en', key: 'app.description', message: 'Empty text' },
    ]);
  });
});
