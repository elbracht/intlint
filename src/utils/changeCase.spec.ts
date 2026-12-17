import changeCase from './changeCase.ts';

describe('changeCase', () => {
  it.each([
    ['sign-in', 'signIn', 'SignIn', 'sign-in', 'sign_in'],
    ['SignIn', 'signIn', 'SignIn', 'sign-in', 'sign_in'],
    ['signIn', 'signIn', 'SignIn', 'sign-in', 'sign_in'],
    ['sign_in', 'signIn', 'SignIn', 'sign-in', 'sign_in'],
    ['SIGN_IN', 'signIn', 'SignIn', 'sign-in', 'sign_in'],
    ['URLButton', 'urlButton', 'UrlButton', 'url-button', 'url_button'],
    ['step2Form', 'step2Form', 'Step2Form', 'step2-form', 'step2_form'],
    ['header', 'header', 'Header', 'header', 'header'],
  ])('should change %j', (name, camel, pascal, kebab, snake) => {
    expect(changeCase(name, 'camel')).toBe(camel);
    expect(changeCase(name, 'pascal')).toBe(pascal);
    expect(changeCase(name, 'kebab')).toBe(kebab);
    expect(changeCase(name, 'snake')).toBe(snake);
  });
});
