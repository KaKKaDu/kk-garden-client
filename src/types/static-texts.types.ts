export type StaticTexts = {
  [key: string]: StaticTexts | string | readonly string[] | ((...args: string[]) => string);
};
