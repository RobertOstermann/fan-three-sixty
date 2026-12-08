import { ZUSTAND_CLIENT_KEY } from "@/store/persistStore";

/**
 * Runs in `<head>` before the first paint, so a reload does not flash the light
 * theme while the app loads. `ThemeProvider` takes over once React has
 * mounted.
 */
export const themeScript = `(function () {
  var theme = "system";
  try {
    theme = JSON.parse(localStorage.getItem("${ZUSTAND_CLIENT_KEY}")).state.theme.theme;
  } catch (error) {}
  var isDark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", isDark);
})();`;
