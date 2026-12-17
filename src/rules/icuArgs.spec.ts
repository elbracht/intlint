import createContext from '../mocks/createContext.ts';
import { icuArgs } from './icuArgs.ts';

const source = {
  title: 'Invitation to {bookTitle}',
  description: '<bold>{name}</bold> invited you',
  rateLimited:
    'Try again in {unit, select, hours {{value, plural, one {# hour} other {# hours}}} other {{value, plural, one {# minute} other {# minutes}}}}.',
  count: 'Step {stepNow} of {stepMax}',
};

describe('icuArgs', () => {
  it('should find no problems if placeholders, tags and cases match', () => {
    const context = createContext(source, {
      title: 'Einladung zu {bookTitle}',
      description: '<bold>{name}</bold> hat dich eingeladen',
      rateLimited:
        'Versuche es in {unit, select, hours {{value, plural, one {# Stunde} other {# Stunden}}} other {{value, plural, =0 {gleich} one {# Minute} other {# Minuten}}}} erneut.',
      count: 'Schritt {stepNow} von {stepMax}',
    });

    expect(icuArgs.check(context, true)).toEqual([]);
  });

  it('should report missing, unknown and changed placeholders', () => {
    const context = createContext(source, {
      title: 'Einladung zu {buchTitel}',
      count: 'Schritt {stepNow, number} von {stepMax}',
    });

    expect(icuArgs.check(context, true)).toEqual([
      {
        locale: 'de',
        key: 'title',
        message: 'Missing placeholder {bookTitle}',
      },
      {
        locale: 'de',
        key: 'title',
        message: 'Unknown placeholder {buchTitel}, not in en',
      },
      {
        locale: 'de',
        key: 'count',
        message: 'Placeholder {stepNow} must be a text like in en',
      },
    ]);
  });

  it('should report missing and unknown tags', () => {
    const context = createContext(source, {
      description: '<fett>{name}</fett> hat dich eingeladen',
    });

    expect(icuArgs.check(context, true)).toEqual([
      { locale: 'de', key: 'description', message: 'Missing tag <bold>' },
      {
        locale: 'de',
        key: 'description',
        message: 'Unknown tag <fett>, not in en',
      },
    ]);
  });

  it('should report missing and unknown select cases', () => {
    const context = createContext(source, {
      rateLimited:
        'In {unit, select, stunden {{value} Stunden} other {{value, plural, one {# Minute} other {# Minuten}}}}.',
    });

    expect(icuArgs.check(context, true)).toEqual([
      {
        locale: 'de',
        key: 'rateLimited',
        message: 'Placeholder {value} must be a plural like in en',
      },
      {
        locale: 'de',
        key: 'rateLimited',
        message: 'Missing case "hours" in {unit}',
      },
      {
        locale: 'de',
        key: 'rateLimited',
        message: 'Unknown case "stunden" in {unit}, not in en',
      },
    ]);
  });

  it('should skip empty and invalid texts', () => {
    const context = createContext(source, {
      title: '',
      description: '<bold>{name}',
    });

    expect(icuArgs.check(context, true)).toEqual([]);
  });
});
