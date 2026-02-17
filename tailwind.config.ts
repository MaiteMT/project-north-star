import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                card: "hsl(var(--card))",
                'card-foreground': "hsl(var(--card-foreground))",
                popover: "hsl(var(--popover))",
                'popover-foreground': "hsl(var(--popover-foreground))",
                primary: "hsl(var(--primary))",
                'primary-foreground': "hsl(var(--primary-foreground))",
                secondary: "hsl(var(--secondary))",
                'secondary-foreground': "hsl(var(--secondary-foreground))",
                muted: "hsl(var(--muted))",
                'muted-foreground': "hsl(var(--muted-foreground))",
                accent: "hsl(var(--accent))",
                'accent-foreground': "hsl(var(--accent-foreground))",
                destructive: "hsl(var(--destructive))",
                'destructive-foreground': "hsl(var(--destructive-foreground))",
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",

                // Project North Star Advisor Colors
                advisor: {
                    health: {
                        DEFAULT: "hsl(150, 60%, 45%)", // Muted Emerald
                        bg: "hsl(150, 30%, 15%)",
                        text: "hsl(150, 60%, 85%)",
                    },
                    strategy: {
                        DEFAULT: "hsl(220, 70%, 55%)", // Muted Blue
                        bg: "hsl(220, 30%, 15%)",
                        text: "hsl(220, 70%, 85%)",
                    },
                    politics: {
                        DEFAULT: "hsl(280, 50%, 50%)", // Muted Purple
                        bg: "hsl(280, 30%, 15%)",
                        text: "hsl(280, 50%, 85%)",
                    },
                    devil: {
                        DEFAULT: "hsl(0, 70%, 50%)", // Muted Red
                        bg: "hsl(0, 30%, 15%)",
                        text: "hsl(0, 70%, 85%)",
                    }
                }
            },
            backgroundImage: {
                'glass-gradient': 'linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.03))',
                'subtle-glow': 'radial-gradient(circle at center, rgba(var(--primary), 0.15) 0%, transparent 70%)',
            },
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
            keyframes: {
                "fade-in": {
                    "0%": { opacity: "0" },
                    "100%": { opacity: "1" },
                },
                "slide-up": {
                    "0%": { transform: "translateY(20px)", opacity: "0" },
                    "100%": { transform: "translateY(0)", opacity: "1" },
                },
                "pulse-subtle": {
                    "0%, 100%": { opacity: "1" },
                    "50%": { opacity: "0.8" },
                }
            },
            animation: {
                "fade-in": "fade-in 0.5s ease-out",
                "slide-up": "slide-up 0.6s ease-out",
                "pulse-subtle": "pulse-subtle 3s infinite ease-in-out",
            }
        },
    },
    plugins: [],
};
export default config;
