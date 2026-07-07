import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17212b",
        mist: "#eef3f8",
        steel: "#53687e",
        teal: "#0f766e",
        coral: "#d95f59",
        amber: "#b7791f"
      },
      boxShadow: {
        panel: "0 10px 35px rgba(23, 33, 43, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
