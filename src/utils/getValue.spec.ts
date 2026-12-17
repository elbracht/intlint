import getValue from './getValue.ts';

const messages = { app: { book: { title: 'Book' } } };

describe('getValue', () => {
  it('should return the text at a dot path', () => {
    expect(getValue(messages, 'app.book.title')).toBe('Book');
  });

  it('should return the object at a dot path', () => {
    expect(getValue(messages, 'app.book')).toEqual({ title: 'Book' });
  });

  it('should return undefined for unknown keys', () => {
    expect(getValue(messages, 'app.page')).toBeUndefined();
    expect(getValue(messages, 'app.book.title.label')).toBeUndefined();
  });

  it('should ignore properties inherited from Object.prototype', () => {
    expect(getValue(messages, 'constructor')).toBeUndefined();
    expect(getValue(messages, 'app.toString')).toBeUndefined();
  });
});
