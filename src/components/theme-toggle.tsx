"use client";

import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { useEffect, useState } from "react";
import { Icon } from "./ui";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);

  function toggle() {
    const next = !dark;
    setDark(next);
    const el = document.documentElement;
    if (next) el.dataset.theme = "dark";
    else delete el.dataset.theme;
    // Chrome can skip repainting inherited text colour on theme switch.
    // Forcing a full restyle makes every element pick up the new tokens.
    el.style.display = "none";
    void el.offsetHeight;
    el.style.display = "";
    try {
      localStorage.setItem("nlz-theme", next ? "dark" : "light");
    } catch {}
  }

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="grid size-9 place-items-center rounded-lg hover:bg-subtle cursor-pointer"
    >
      <Icon icon={dark ? Sun03Icon : Moon02Icon} size={18} />
    </button>
  );
}
