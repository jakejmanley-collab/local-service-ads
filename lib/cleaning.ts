// level 1 = every visit, 2 = deep clean, 3 = move-out only
export type Level = 1 | 2 | 3;
export const CLEANS: { value: Level; label: string; title: string }[] = [
  { value: 1, label: 'Regular clean', title: 'Cleaning checklist' },
  { value: 2, label: 'Deep clean', title: 'Deep cleaning checklist' },
  { value: 3, label: 'Move-out clean', title: 'Move-out cleaning checklist' },
];
export const ROOMS: { name: string; tasks: [string, Level][] }[] = [
  { name: 'Kitchen', tasks: [['Wipe counters and backsplash', 1], ['Clean sink and faucet', 1], ['Clean stovetop', 1], ['Wipe outside of appliances', 1], ['Clean inside microwave', 1], ['Empty trash', 1], ['Sweep and mop floor', 1], ['Clean range hood and filter', 2], ['Wipe cabinet fronts and handles', 2], ['Clean inside oven', 2], ['Clean behind small appliances', 2], ['Clean inside fridge and freezer', 3], ['Clean inside cabinets and drawers', 3]] },
  { name: 'Bathrooms', tasks: [['Scrub toilet, inside and out', 1], ['Clean shower and tub', 1], ['Clean sink, counter and faucet', 1], ['Clean mirror', 1], ['Empty trash', 1], ['Sweep and mop floor', 1], ['Scrub tile and grout', 2], ['Remove buildup from glass and showerhead', 2], ['Clean exhaust fan cover', 2], ['Clean inside cabinets and drawers', 3]] },
  { name: 'Bedrooms', tasks: [['Dust surfaces', 1], ['Make beds or change sheets', 1], ['Vacuum or mop floor', 1], ['Empty trash', 1], ['Vacuum under the bed', 2], ['Dust blinds and window sills', 2], ['Clean inside closets', 3]] },
  { name: 'Living areas', tasks: [['Dust surfaces and shelves', 1], ['Wipe tables', 1], ['Vacuum rugs and floors', 1], ['Mop hard floors', 1], ['Vacuum sofas, under the cushions', 2], ['Dust blinds and window sills', 2], ['Dust light fixtures and ceiling fans', 2]] },
  { name: 'Entry, halls and stairs', tasks: [['Vacuum or mop floors and stairs', 1], ['Wipe switches and door handles', 1], ['Wipe handrails', 1], ['Wipe baseboards', 2], ['Wipe doors and frames', 2]] },
  { name: 'Laundry room', tasks: [['Wipe outside of washer and dryer', 1], ['Clean sink', 1], ['Sweep and mop floor', 1], ['Clean lint trap area', 2], ['Clean inside cabinets', 3]] },
  { name: 'Before you leave', tasks: [['Clean inside of windows', 3], ['Remove marks from walls', 3], ['Check every closet and cabinet is empty', 3], ['Take out all trash', 1], ['Walk through every room', 1], ['Lights off and doors locked', 1]] },
];
export const tasksFor = (room: string, level: Level) => (ROOMS.find((r) => r.name === room)?.tasks || []).filter(([, l]) => l <= level).map(([t]) => t);
