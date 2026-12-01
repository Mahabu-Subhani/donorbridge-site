// Phosphor icons (regular weight), imported as raw SVG so they inline at build time
// and can also be used by page scripts that draw markup in the browser.
import arrowRight from "@phosphor-icons/core/assets/regular/arrow-right.svg?raw";
import arrowUpRight from "@phosphor-icons/core/assets/regular/arrow-up-right.svg?raw";
import arrowUp from "@phosphor-icons/core/assets/regular/arrow-up.svg?raw";
import sealCheck from "@phosphor-icons/core/assets/regular/seal-check.svg?raw";
import scales from "@phosphor-icons/core/assets/regular/scales.svg?raw";
import diceFive from "@phosphor-icons/core/assets/regular/dice-five.svg?raw";
import usersThree from "@phosphor-icons/core/assets/regular/users-three.svg?raw";
import plus from "@phosphor-icons/core/assets/regular/plus.svg?raw";
import prohibit from "@phosphor-icons/core/assets/regular/prohibit.svg?raw";
import arrowsLeftRight from "@phosphor-icons/core/assets/regular/arrows-left-right.svg?raw";
import check from "@phosphor-icons/core/assets/regular/check.svg?raw";
import checkCircle from "@phosphor-icons/core/assets/regular/check-circle.svg?raw";
import warningCircle from "@phosphor-icons/core/assets/regular/warning-circle.svg?raw";
import magnifyingGlass from "@phosphor-icons/core/assets/regular/magnifying-glass.svg?raw";

const ICONS = {
  "arrow-right": arrowRight,
  "arrow-up-right": arrowUpRight,
  "arrow-up": arrowUp,
  "seal-check": sealCheck,
  scales,
  "dice-five": diceFive,
  "users-three": usersThree,
  plus,
  prohibit,
  "arrows-left-right": arrowsLeftRight,
  check,
  "check-circle": checkCircle,
  "warning-circle": warningCircle,
  "magnifying-glass": magnifyingGlass,
};

/** SVG markup for a Phosphor icon, hidden from screen readers. */
export const icon = (name, size = 20, cls = "") =>
  ICONS[name].replace("<svg ", `<svg width="${size}" height="${size}" class="icon ${cls}" aria-hidden="true" focusable="false" `);
