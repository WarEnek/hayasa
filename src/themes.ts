import colors from './palettes.json' with { type: 'json' };

export const themes = Object.freeze({
  light: Object.freeze({ ...colors.light }),
  dark: Object.freeze({ ...colors.dark }),
});
