import walkMessages from './walkMessages.ts';

describe('walkMessages', () => {
  it('should visit every key in file order, parents before children', () => {
    const keys: string[] = [];

    walkMessages(
      { common: { cancel: 'Cancel' }, app: { book: { title: 'Book' } } },
      (key) => keys.push(key),
    );

    expect(keys).toEqual([
      'common',
      'common.cancel',
      'app',
      'app.book',
      'app.book.title',
    ]);
  });

  it('should pass the value of every key', () => {
    const values: unknown[] = [];

    walkMessages({ app: { title: 'Title' } }, (_, value) => values.push(value));

    expect(values).toEqual([{ title: 'Title' }, 'Title']);
  });
});
