// Telosgard's dark palette and type, from crates/ui/style/base.css, so the film matches the app.
import { loadFont as loadNewsreader } from "@remotion/google-fonts/Newsreader";
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { Easing } from "remotion";

const news = loadNewsreader("normal", { weights: ["300", "400"], subsets: ["latin", "latin-ext"] });
loadNewsreader("italic", { weights: ["300", "400"], subsets: ["latin", "latin-ext"] });
const jakarta = loadJakarta("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin", "latin-ext"] });

export const font = {
  display: `${news.fontFamily}, "Iowan Old Style", Georgia, serif`,
  sans: `${jakarta.fontFamily}, -apple-system, "Helvetica Neue", sans-serif`,
};

export const color = {
  night: "#060E0A", // stage black, a touch of green
  bg: "#0F1F17",
  surface: "#1E3A2E",
  raised: "#24443A",
  fill: "#3E5A3F",
  ink: "#F4F5EF",
  text: "#C7CBB8",
  muted: "#9DAD98",
  line: "#6B7F67",
  gold: "#D4B062",
  goldDeep: "#9C7A2E",
  goldLight: "#F1D894",
  mint: "#9CC9B9",
  up: "#7FC97A",
  down: "#E8826B",
  okBg: "#2E513A",
  okInk: "#A6DBA1",
};

/** Gold text with a soft metallic sweep, as on a keynote title. */
export const goldText = {
  backgroundImage: `linear-gradient(100deg, ${color.goldDeep} 0%, ${color.gold} 30%, ${color.goldLight} 50%, ${color.gold} 70%, ${color.goldDeep} 100%)`,
  backgroundClip: "text",
  WebkitBackgroundClip: "text",
  color: "transparent",
  paddingLeft: "0.06em",
  paddingRight: "0.06em",
} as const;

/** Apple-like ease-out: quick start, long gentle landing. */
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
