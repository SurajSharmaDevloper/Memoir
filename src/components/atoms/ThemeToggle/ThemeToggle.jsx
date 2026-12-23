import { useEffect, useRef, useState } from "react";
import {
  SunDim,
  MoonStars,
  Monitor,
  CaretDown,
  Check,
} from "@phosphor-icons/react";

import "./ThemeToggle.css";

const THEME_OPTIONS = [
  {
    value: "light",
    label: "Light",
    description: "Always use light appearance",
    icon: SunDim,
  },
  {
    value: "dark",
    label: "Dark",
    description: "Always use dark appearance",
    icon: MoonStars,
  },
  {
    value: "system",
    label: "System",
    description: "Follow device appearance",
    icon: Monitor,
  },
];

const getStoredTheme = () => {
  const savedTheme = localStorage.getItem("memoir-theme");

  return ["light", "dark", "system"].includes(savedTheme)
    ? savedTheme
    : "light";
};

const getSystemTheme = () => {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const ThemeToggle = () => {
  const [theme, setTheme] = useState(getStoredTheme);
  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef(null);

  // Determine actual theme
  const activeTheme = theme === "system" ? getSystemTheme() : theme;

  // Apply theme and save preference
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", activeTheme);

    localStorage.setItem("memoir-theme", theme);
  }, [theme, activeTheme]);

  // Listen for system theme changes
  useEffect(() => {
    if (theme !== "system") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleSystemChange = (event) => {
      document.documentElement.setAttribute(
        "data-theme",
        event.matches ? "dark" : "light",
      );
    };

    mediaQuery.addEventListener("change", handleSystemChange);

    return () => {
      mediaQuery.removeEventListener("change", handleSystemChange);
    };
  }, [theme]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Close dropdown with Escape
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Update selected theme
  const handleThemeChange = (selectedTheme) => {
    setTheme(selectedTheme);
    setIsOpen(false);
  };

  const selectedOption = THEME_OPTIONS.find((option) => option.value === theme);

  const ActiveIcon = activeTheme === "dark" ? MoonStars : SunDim;

  return (
    <div className="theme-dropdown" ref={dropdownRef}>
      {/* Single Theme Button */}
      <button
        type="button"
        className="theme-dropdown-trigger"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={`Appearance: ${selectedOption.label}`}
      >
        <ActiveIcon size={21} weight="duotone" />

        <span className="theme-dropdown-label">{selectedOption.label}</span>

        <CaretDown
          size={15}
          weight="bold"
          className={`theme-chevron ${isOpen ? "open" : ""}`}
        />
      </button>

      {/* Custom Dropdown */}
      {isOpen && (
        <div
          className="theme-dropdown-menu"
          role="group"
          aria-label="Theme options"
        >
          <div className="theme-menu-heading">
            Appearance
            <span>Choose your theme</span>
          </div>

          {THEME_OPTIONS.map((option) => {
            const OptionIcon = option.icon;
            const isSelected = theme === option.value;

            return (
              <button
                key={option.value}
                type="button"
                className={`theme-option ${isSelected ? "selected" : ""}`}
                onClick={() => handleThemeChange(option.value)}
                aria-pressed={isSelected}
              >
                <OptionIcon size={21} weight="duotone" />

                <span className="theme-option-content">
                  <strong>{option.label}</strong>
                  <small>{option.description}</small>
                </span>

                {isSelected && (
                  <Check size={18} weight="bold" className="theme-check" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ThemeToggle;
