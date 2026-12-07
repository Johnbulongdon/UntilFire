/**
 * The free-days sky as a picture (D-157): a 1080 x 1350 night sky with one gold
 * star per free day, a faint galaxy band, Bean and one short line of text.
 * Star positions come from lib/star-sky (the same sky as the Your sky page), so
 * a given day count always draws the same picture. The card carries the day
 * count and nothing else: no income, savings, age, city or year.
 */
import { SKY_H, SKY_W, starSky } from "./star-sky.ts";

export const SKY_CARD_W = 1080;
export const SKY_CARD_H = 1350;
/** Where a shared card sends people; lands on the landing hero's first question. */
export const SKY_SHARE_URL = "https://www.untilfire.com/?source=share-sky";
export const SKY_CARD_FILE = "my-free-days-sky.png";

const GOLD = "#FFE58A";
const MINT = "#7FF0C4";
const FONT = "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";

/** The whole-day count the card may show: 1 to 365, else null (no card). */
export function skyCardDays(days: number | null | undefined): number | null {
  if (typeof days !== "number" || !Number.isFinite(days)) return null;
  const whole = Math.floor(days);
  return whole >= 1 ? Math.min(365, whole) : null;
}

/** The sentence the card ends with, singular for one day. */
export function skyCardLines(days: number) {
  return {
    lead: "My money already pays for",
    unit: days === 1 ? "day of every year." : "days of every year.",
    foot: "Find yours at untilfire.com",
  };
}

/** Fonts the canvas needs, loaded before drawing so text never falls back. */
export async function loadSkyCardFonts() {
  if (typeof document === "undefined" || !document.fonts) return;
  await Promise.all([
    document.fonts.load(`200 220px Inter`, "0123456789"),
    document.fonts.load(`400 44px Inter`, "My money"),
    document.fonts.load(`600 56px Inter`, "days"),
  ]).catch(() => {});
}

/**
 * Draws the card on a canvas. `bean` is an already-loaded picture of Bean (the
 * shared Bean component rendered to an image); null skips it.
 */
export function drawSkyCard(canvas: HTMLCanvasElement, rawDays: number, bean: CanvasImageSource | null) {
  const days = skyCardDays(rawDays);
  if (days === null) return;
  const W = SKY_CARD_W, H = SKY_CARD_H;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);

  // The sky keeps to the top 62% so the words below stay clear of stars.
  const skyH = H * 0.62;
  const sx = W / SKY_W, sy = skyH / SKY_H;

  // Faint galaxy band, bottom left to top right, like the Your sky page.
  ctx.save();
  ctx.translate(W / 2, skyH * 0.5);
  ctx.rotate(-0.42);
  const band = ctx.createLinearGradient(0, -190, 0, 190);
  band.addColorStop(0, "rgba(91,75,196,0)");
  band.addColorStop(0.5, "rgba(122,107,224,0.26)");
  band.addColorStop(1, "rgba(91,75,196,0)");
  ctx.fillStyle = band;
  ctx.fillRect(-W, -190, W * 2, 380);
  ctx.restore();

  const sky = starSky(days);
  ctx.fillStyle = "rgba(201,198,235,0.4)";
  for (const s of sky.dim) {
    ctx.beginPath();
    ctx.arc(s.x * sx, s.y * sy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of sky.gold) {
    const x = s.x * sx, y = s.y * sy;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 16);
    glow.addColorStop(0, "rgba(255,229,138,0.55)");
    glow.addColorStop(1, "rgba(255,229,138,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bean, glowing low on the right.
  if (bean) {
    const size = 250, bx = W - 140 - size, by = H * 0.6 - size * 0.45;
    const halo = ctx.createRadialGradient(bx + size / 2, by + size / 2, 10, bx + size / 2, by + size / 2, size * 0.8);
    halo.addColorStop(0, "rgba(127,240,196,0.25)");
    halo.addColorStop(1, "rgba(127,240,196,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(bx - size, by - size, size * 3, size * 3);
    ctx.drawImage(bean, bx, by, size, size);
  }

  const { lead, unit, foot } = skyCardLines(days);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = "#C9C9C4";
  ctx.font = `400 44px ${FONT}`;
  ctx.fillText(lead, 80, H - 430);
  ctx.fillStyle = GOLD;
  ctx.font = `200 220px ${FONT}`;
  ctx.fillText(String(days), 72, H - 245);
  ctx.fillStyle = "#F2F2F0";
  ctx.font = `600 56px ${FONT}`;
  ctx.fillText(unit, 80, H - 160);
  ctx.fillStyle = MINT;
  ctx.font = `400 36px ${FONT}`;
  ctx.fillText(foot, 80, H - 80);
}
