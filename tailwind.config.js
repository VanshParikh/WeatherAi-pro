/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        ocean: "#0f766e",
        skyglass: "#e0f2fe",
        sand: "#f8fafc",
        sun: "#f59e0b",
      },
      boxShadow: {
        panel: "0 20px 45px rgba(15, 23, 42, 0.12)",
      },
      backgroundImage: {
        "hero-mesh":
          "radial-gradient(circle at top left, rgba(56, 189, 248, 0.35), transparent 35%), radial-gradient(circle at right, rgba(245, 158, 11, 0.18), transparent 30%), linear-gradient(135deg, #f8fafc 0%, #eff6ff 55%, #ecfeff 100%)",
      },
    },
  },
  plugins: [],
};
