export const AppInfo = {
  name: "AE Check",
} as const;

export const AEData = {
  elementTags: [0, 1, 2, 3, 4, 5, 6, 7].map((a) => `personality00${a}`),
  weaponTags: [0, 1, 2, 3, 4, 5, 6, 7].map((a) => `personality01${a}`),
} as const;
