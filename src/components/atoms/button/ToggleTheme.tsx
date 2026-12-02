import { Sun, Moon } from "lucide-react";
import useConfigStore from "../../../store/useConfigStore";
import { ThemeOptions } from "../../../constants/enum";

function ToggleThemeButton() {
  const { theme, toggleTheme } = useConfigStore();
  const dark = theme === ThemeOptions.dark;

  return (
    <button
      type="button"
      className="ae-key ae-key-square ae-theme"
      aria-label="Dark Mode"
      aria-pressed={dark}
      onClick={() => toggleTheme(dark ? ThemeOptions.light : ThemeOptions.dark)}
    >
      {dark ? <Moon /> : <Sun />}
    </button>
  );
}

export default ToggleThemeButton;
