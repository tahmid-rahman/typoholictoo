export const THEMES = {
  ink: {
    label: "Ink & Amber",
    vars: {
      "--ink": "#14121C", "--ink-soft": "#1D1929", "--ink-elevated": "#262034",
      "--parchment": "#F1EAE0", "--parchment-dim": "#948C9E",
      "--amber": "#E8A33D", "--amber-dim": "#7A5B2A",
      "--correct": "#7FBF9C", "--error": "#E2637A", "--ring": "rgba(232, 163, 61, 0.35)",
    },
  },
  linen: {
    label: "Linen & Olive",
    vars: {
      "--ink": "#EDE6D6", "--ink-soft": "#E3DAC6", "--ink-elevated": "#D8CDB4",
      "--parchment": "#332E22", "--parchment-dim": "#847A61",
      "--amber": "#6B7A3A", "--amber-dim": "#9AA876",
      "--correct": "#4C8B6B", "--error": "#C15C4A", "--ring": "rgba(107, 122, 58, 0.25)",
    },
  },
  terminal: {
    label: "Terminal Mint",
    vars: {
      "--ink": "#0B0E0C", "--ink-soft": "#121613", "--ink-elevated": "#1B211C",
      "--parchment": "#E4F5E8", "--parchment-dim": "#5F7A67",
      "--amber": "#4ADE80", "--amber-dim": "#2E7D4F",
      "--correct": "#4ADE80", "--error": "#F87171", "--ring": "rgba(74, 222, 128, 0.3)",
    },
  },
  dusk: {
    label: "Rose Dusk",
    vars: {
      "--ink": "#1B1526", "--ink-soft": "#251D33", "--ink-elevated": "#312640",
      "--parchment": "#F3E9F1", "--parchment-dim": "#9C8AA8",
      "--amber": "#E48AA6", "--amber-dim": "#8A4F63",
      "--correct": "#8FBF9C", "--error": "#E2637A", "--ring": "rgba(228, 138, 166, 0.3)",
    },
  },
  ocean: {
    label: "Ocean Deep",
    vars: {
      "--ink": "#0B1B26", "--ink-soft": "#122736", "--ink-elevated": "#193446",
      "--parchment": "#E4F1F5", "--parchment-dim": "#6D93A3",
      "--amber": "#3DC8E8", "--amber-dim": "#2A7C91",
      "--correct": "#5BC9A0", "--error": "#E8756B", "--ring": "rgba(61, 200, 232, 0.3)",
    },
  },
  sakura: {
    label: "Sakura",
    vars: {
      "--ink": "#231A20", "--ink-soft": "#2E222A", "--ink-elevated": "#3B2C35",
      "--parchment": "#FBEEF3", "--parchment-dim": "#A6899A",
      "--amber": "#F5A8C5", "--amber-dim": "#9C5D77",
      "--correct": "#9BD4A8", "--error": "#E8637A", "--ring": "rgba(245, 168, 197, 0.3)",
    },
  },
  desert: {
    label: "Desert Dune",
    vars: {
      "--ink": "#2A2118", "--ink-soft": "#352A1E", "--ink-elevated": "#453626",
      "--parchment": "#F5E9D6", "--parchment-dim": "#B49E7D",
      "--amber": "#E0954A", "--amber-dim": "#8A5C2E",
      "--correct": "#9BBF7F", "--error": "#D4634F", "--ring": "rgba(224, 149, 74, 0.3)",
    },
  },
  monochrome: {
    label: "Monochrome",
    vars: {
      "--ink": "#141414", "--ink-soft": "#1E1E1E", "--ink-elevated": "#2A2A2A",
      "--parchment": "#EDEDED", "--parchment-dim": "#8A8A8A",
      "--amber": "#FFFFFF", "--amber-dim": "#9A9A9A",
      "--correct": "#B8E0C4", "--error": "#E88888", "--ring": "rgba(255, 255, 255, 0.2)",
    },
  },
  sunset: {
    label: "Sunset Blaze",
    vars: {
      "--ink": "#241522", "--ink-soft": "#301D2C", "--ink-elevated": "#3E2739",
      "--parchment": "#FCEEE2", "--parchment-dim": "#B58C99",
      "--amber": "#F2794A", "--amber-dim": "#9A4C2C",
      "--correct": "#8ED0A0", "--error": "#F2456B", "--ring": "rgba(242, 121, 74, 0.3)",
    },
  },
  forest: {
    label: "Forest Floor",
    vars: {
      "--ink": "#141C16", "--ink-soft": "#1C271F", "--ink-elevated": "#25332A",
      "--parchment": "#E8F0E5", "--parchment-dim": "#7C9885",
      "--amber": "#7FBF6B", "--amber-dim": "#4E7A40",
      "--correct": "#7FBF6B", "--error": "#E0715F", "--ring": "rgba(127, 191, 107, 0.3)",
    },
  },
  midnight: {
    label: "Midnight Blue",
    vars: {
      "--ink": "#0D1220", "--ink-soft": "#141B2E", "--ink-elevated": "#1C263D",
      "--parchment": "#E6ECF7", "--parchment-dim": "#7686A8",
      "--amber": "#6E8CF2", "--amber-dim": "#41528F",
      "--correct": "#6FCF9C", "--error": "#EC6F82", "--ring": "rgba(110, 140, 242, 0.3)",
    },
  },
  candy: {
    label: "Candy Pop",
    vars: {
      "--ink": "#1A1A2E", "--ink-soft": "#22223B", "--ink-elevated": "#2E2E4D",
      "--parchment": "#F4F1FA", "--parchment-dim": "#9490B5",
      "--amber": "#FFC857", "--amber-dim": "#B08830",
      "--correct": "#5FE0B8", "--error": "#FF6B9D", "--ring": "rgba(255, 200, 87, 0.3)",
    },
  },
};

export function applyTheme(key) {
  const theme = THEMES[key] || THEMES.ink;
  const root = document.documentElement;
  for (const [k, v] of Object.entries(theme.vars)) {
    root.style.setProperty(k, v);
  }
}
