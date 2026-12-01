import React, { createContext, useContext } from 'react';

export const LIGHT = {
  bg: '#FBF6F3',
  ink: '#2B2024',
  muted: '#6B5B61',
  wine: '#8E2D47',
  rose: '#B4415E',
  blush: '#FBEAEE',
  pink: '#F3CCD6',
  line: '#EFE1DC',
  cream: '#FFF9F6',
  white: '#FFFFFF',
  soft: '#F6EDE9',
  tabActive: '#FFFFFF',
  barOld: '#D9A3B2',
  yearSaved: '#D9849A',
  offDay: '#BBA9AF',
  switchOff: '#CDBFC4',
  onWine: '#F6DCE3',
  onWineTitle: '#F9C9D4',
  onAccent: '#FFFFFF',
  onPeriod: '#8E2D47',
  todayRing: '#8E2D47',
  fertileBg: '#E4F3EE',
  fertileInk: '#1F6A58',
  ovulationBg: '#FFF0E3',
  ovulationInk: '#B85D19',
  waterBg: '#EAF4FA',
  waterInk: '#2B6E94',
  warnBg: '#FFF3E6',
  warnInk: '#9C4D11',
  danger: '#A82841',
};

export const DARK = {
  bg: '#130E10',
  ink: '#F7ECEF',
  muted: '#B59EA5',
  wine: '#8E2D47',
  rose: '#C94B6C',
  blush: '#361E26',
  pink: '#542B39',
  line: '#382B30',
  cream: '#2B2125',
  white: '#21191C',
  soft: '#171113',
  tabActive: '#2B2125',
  barOld: '#6E4653',
  yearSaved: '#9B4D63',
  offDay: '#5C4A50',
  switchOff: '#4A3B40',
  onWine: '#F6DCE3',
  onWineTitle: '#F9C9D4',
  onAccent: '#FFFFFF',
  onPeriod: '#F9C9D4',
  todayRing: '#F3CCD6',
  fertileBg: '#19352E',
  fertileInk: '#85D5BE',
  ovulationBg: '#3A2516',
  ovulationInk: '#F5B076',
  waterBg: '#1A2D38',
  waterInk: '#7CC3E8',
  warnBg: '#362417',
  warnInk: '#F2AE78',
  danger: '#E05A74',
};

export const THEMES = { light: LIGHT, dark: DARK };
export const C = LIGHT;

export const F = {
  display: 'Roboto_700Bold',
  reg: 'Roboto_400Regular',
  med: 'Roboto_500Medium',
  semi: 'Roboto_600SemiBold',
};

const ThemeContext = createContext(LIGHT);

export function ThemeProvider({ mode = 'light', children }) {
  const palette = mode === 'dark' ? DARK : LIGHT;
  return <ThemeContext.Provider value={palette}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
