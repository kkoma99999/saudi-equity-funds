/** Categorical palette derived from the brand colors, for charts. */
export const CHART_COLORS = [
  '#235bc9',
  '#00a98f',
  '#334b5b',
  '#7a5cd0',
  '#e08a1e',
  '#1a8a4c',
  '#c0497b',
  '#3aa0c9',
  '#9aa636',
  '#b5552f',
  '#5b6677',
  '#0d6fb8',
];

export function colorAt(i: number): string {
  return CHART_COLORS[i % CHART_COLORS.length];
}
