// Constants only (no imports), so client components can use them without pulling in server code.

// Overall status of a development as a whole (set on the development).
export const STAGE_LABELS = {
  pre_sale: 'Pre-sale',
  under_construction: 'Under construction',
  ready: 'Ready to move in',
  sold_out: 'Sold out',
} as const;
export type DevelopmentStage = keyof typeof STAGE_LABELS;
export const STAGES = Object.keys(STAGE_LABELS) as DevelopmentStage[];

// Build stage of an individual home (set on the property). One development can mix all three.
export const UNIT_STAGE_LABELS = {
  ready: 'Ready to move in',
  under_construction: 'Under construction',
  pre_sale: 'Off-plan',
} as const;
export type UnitStage = keyof typeof UNIT_STAGE_LABELS;
// Display order: what can be lived in now comes first.
export const UNIT_STAGES = Object.keys(UNIT_STAGE_LABELS) as UnitStage[];

export function formatMonthYear(date: string | null | undefined, style: 'long' | 'short' = 'long'): string | null {
  if (!date) return null;
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-US', { month: style, year: 'numeric' });
}
