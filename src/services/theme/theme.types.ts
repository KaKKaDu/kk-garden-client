import type { SuccessDataAny } from '@kk-garden/shared/errors';

export type ThemeChartColorName =
  '--chart-1' | '--chart-2' | '--chart-3' | '--chart-4' | '--chart-5';

export type ThemeChartColorAliasName =
  '--color-chart-1' | '--color-chart-2' | '--color-chart-3' | '--color-chart-4' | '--color-chart-5';

export type ThemeSvgColorName =
  '--svg-base' | '--svg-deep' | '--svg-dark' | '--svg-light' | '--svg-pale';

export type ThemeColorName =
  | ThemeChartColorName
  | ThemeChartColorAliasName
  | '--background'
  | '--foreground'
  | '--card'
  | '--card-foreground'
  | '--popover'
  | '--popover-foreground'
  | '--primary'
  | '--primary-foreground'
  | '--secondary'
  | '--secondary-foreground'
  | '--muted'
  | '--muted-foreground'
  | '--accent'
  | '--accent-foreground'
  | '--sharing-approved'
  | '--sharing-pending'
  | '--sharing-incoming'
  | '--sharing-outgoing'
  | '--destructive'
  | '--border'
  | '--input'
  | '--ring'
  | ThemeSvgColorName
  | '--sidebar'
  | '--sidebar-foreground'
  | '--sidebar-primary'
  | '--sidebar-primary-foreground'
  | '--sidebar-accent'
  | '--sidebar-accent-foreground'
  | '--sidebar-border'
  | '--sidebar-ring';

export type ThemeColorMap = Record<ThemeColorName, string>;

export type ThemeSvgColorMap = Pick<ThemeColorMap, ThemeSvgColorName>;

export type ThemeChartColorMap = Pick<
  ThemeColorMap,
  ThemeChartColorName | ThemeChartColorAliasName
>;

export type ThemeColorPalette = {
  light: ThemeColorMap;
  dark: ThemeColorMap;
};

export type ThemePaletteResult = SuccessDataAny<ThemeColorPalette>;
export type ThemeApplyResult = SuccessDataAny<{ applied: true }>;
