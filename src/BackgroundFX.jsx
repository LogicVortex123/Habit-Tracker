import { useMemo } from "react";

const EFFECTS = ["aurora", "sunset", "mesh"];

function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function BackgroundFX({ effect = "aurora", theme = "light", enabled = true, celebrate = false }) {
  const safeEffect = useMemo(() => (EFFECTS.includes(effect) ? effect : "aurora"), [effect]);

 
  if (!enabled || prefersReducedMotion()) return null;

  const cls = ["bgFx", `bgFx--${safeEffect}`, theme === "dark" ? "bgFx--dark" : "bgFx--light"];
  if (celebrate) cls.push("bgFx--celebrate");

  return <div className={cls.join(" ")} aria-hidden="true" />;
}

