import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        // Pixelová dílna: the old pixel/rounded fonts are swapped for Nunito + Rubik,
        // so every existing game picks up the new look without per-game changes.
        game: ['Nunito', 'Noto Sans KR', 'sans-serif'],
        body: ['Rubik', 'Noto Sans KR', 'system-ui', 'sans-serif'],
        display: ['Nunito', 'Noto Sans KR', 'sans-serif'],
      },
      colors: {
        paper: "#F5FBF9",
        ink: { DEFAULT: "#1D1B16", soft: "#5E584C", muted: "#3D392F" },
        gold: { DEFAULT: "#F9A21F", soft: "#E1F4F0" },
        turq: "#1DAF92",
        // step numbers 1., 2., 3.
        num: "#A8E6DA",
        // anything the user has selected or tapped
        sel: { DEFAULT: "#FFD6A0", soft: "#FFEBD0" },
        signal: "#15846E",
        meadow: "#DDEFC4",
        // "correct / matched" state in games (green), separate from the turquoise primary
        leaf: { DEFAULT: "#2E7D4F", soft: "#E3F1DA" },
        sand: { DEFAULT: "#E4EFEC", line: "#A39A85", text: "#6B6455" },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        ground: "hsl(var(--ground-color))",
        sky: "hsl(var(--sky-color))",
        "share-bg": "hsl(var(--share-bg))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%, 60%": { transform: "translateX(-4px)" },
          "40%, 80%": { transform: "translateX(4px)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        shake: "shake 0.4s ease-in-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
