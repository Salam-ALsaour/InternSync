/** Design system tokens (Design 8.2, refreshed by CR-15). The older names (primary, ground, line, ink, advisory)
 *  keep their meaning; the shades, the accent, and the shadows are new. Sizes are in rem, and the root font size
 *  grows on wide screens (index.css), so text, icons, and spacing scale together up to 2K and 4K. */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ['"IBM Plex Sans Arabic"', "system-ui", "sans-serif"] },
      colors: {
        primary: {
          DEFAULT: "#1F3864", active: "#2E4D84",
          50: "#F0F4FA", 100: "#DFE8F5", 200: "#BFD0EB", 300: "#93AFDA", 400: "#6187C4",
          500: "#3E66AB", 600: "#2E4D84", 700: "#1F3864", 800: "#172A4B", 900: "#0F1C33",
        },
        accent: { DEFAULT: "#0E7C70", soft: "#E3F4F1", strong: "#0A5F56" },
        ground: "#F4F6F9",
        line: "#DCE2EA",
        ink: { DEFAULT: "#1A2233", muted: "#566173" },
        advisory: { fg: "#9A4410", bg: "#FFF4E8" },
      },
      borderRadius: { card: "1rem", ctl: "0.625rem" },
      boxShadow: {
        card: "0 1px 2px rgba(16, 24, 40, 0.04), 0 1px 3px rgba(16, 24, 40, 0.06)",
        lift: "0 12px 32px -12px rgba(16, 24, 40, 0.22)",
        glow: "0 18px 50px -18px rgba(31, 56, 100, 0.45)",
      },
      maxWidth: { page: "92rem" },
      keyframes: {
        shimmer: { "0%": { backgroundPosition: "-40rem 0" }, "100%": { backgroundPosition: "40rem 0" } },
        rise: { "0%": { opacity: "0", transform: "translateY(0.5rem)" }, "100%": { opacity: "1", transform: "none" } },
        float: { "0%, 100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-0.4rem)" } },
      },
      animation: {
        shimmer: "shimmer 1.4s linear infinite",
        rise: "rise 0.35s ease-out both",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
