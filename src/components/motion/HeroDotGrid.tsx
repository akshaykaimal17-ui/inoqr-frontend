import DotGrid from "../bg/DotGrid";
import { useTheme } from "../../services/theme";

/**
 * Hero backdrop for the landing page.
 *
 * React Bits' Dot Grid, tuned to the INOQR palette: a quiet monochrome
 * grid at rest that lights up in the brand accent around the cursor and
 * ripples on click. Colors follow the active light/dark theme.
 */
export function HeroDotGrid() {
  const { theme } = useTheme();
  const dark = theme === "dark";

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black_60%,transparent_98%)]"
    >
      <DotGrid
        className="h-full w-full"
        baseColor={dark ? "#33333A" : "#D6D6D6"}
        activeColor={dark ? "#60A5FA" : "#0066FF"}
        dotSize={5}
        gap={22}
        proximity={150}
        strength={1}
        bounce={0.6}
        tension={0.4}
        returnDuration={0.8}
        shockRadius={300}
        shockStrength={5}
        swell={0.8}
        stretch={0.5}
        glow={0.5}
        fade={0}
        opacity={1}
        intro
        mouseInteraction
        clickShock
      />
    </div>
  );
}
