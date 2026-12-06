import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: {
    colors: { forest: "#294237", meadow: "#88A65D", parchment: "#F3E6C6", wood: "#78513A", gold: "#E2B54E", river: "#6599A1" },
    fontFamily: { display: ["var(--font-archivo)"], sans: ["var(--font-atkinson)"], mono: ["var(--font-plex)"] },
    borderRadius: { none: "0px" }
  } }, plugins: []
};
export default config;
