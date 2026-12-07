"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Bean from "@/components/ui/Bean";
import { Button } from "@/components/ui";
import { trackSkyCardShared } from "@/lib/analytics";
import {
  SKY_CARD_FILE, SKY_SHARE_URL, drawSkyCard, loadSkyCardFonts, skyCardDays, skyCardLines,
} from "@/lib/sky-card";

/**
 * "Save my sky" (D-157): the free days as a 1080 x 1350 picture to share, on
 * Your sky only, and only with a real count of one day or more. The picture and
 * the link carry the day count and nothing else; the share event sends the
 * method, never the count. Like the page around it this is a fixed night sky,
 * so its colours are the same in light and dark.
 */

const FONT = "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";
const MUTED = "#B9B6C8";
const MINT = "#7FF0C4";

/** Bean from the shared component, as a picture the canvas can draw. */
async function beanImage(): Promise<HTMLImageElement | null> {
  try {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const markup = renderToStaticMarkup(<Bean mood="happy" size={250} animate={false} />)
      .replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
    await img.decode();
    return img;
  } catch {
    return null;
  }
}

function toBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

export default function SkyShareCard({ days }: { days: number }) {
  const count = skyCardDays(days);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [picture, setPicture] = useState<{ blob: Blob; url: string } | null>(null);
  const [canShareFile, setCanShareFile] = useState(false);
  const [status, setStatus] = useState<"idle" | "saved" | "failed">("idle");
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setStatus("idle");
    opener.current?.focus();
  }, []);

  useEffect(() => () => { if (picture) URL.revokeObjectURL(picture.url); }, [picture]);
  useEffect(() => {
    if (!open) return;
    closer.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (count === null) return null;

  const make = async () => {
    setBusy(true);
    setStatus("idle");
    try {
      await loadSkyCardFonts();
      const canvas = document.createElement("canvas");
      drawSkyCard(canvas, count, await beanImage());
      const blob = await toBlob(canvas);
      if (!blob) throw new Error("no picture");
      const file = new File([blob], SKY_CARD_FILE, { type: "image/png" });
      setCanShareFile(typeof navigator.canShare === "function" && typeof navigator.share === "function" && navigator.canShare({ files: [file] }));
      setPicture({ blob, url: URL.createObjectURL(blob) });
      setOpen(true);
    } catch {
      setStatus("failed");
    } finally {
      setBusy(false);
    }
  };

  const download = () => {
    if (!picture) return;
    const a = document.createElement("a");
    a.href = picture.url;
    a.download = SKY_CARD_FILE;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setStatus("saved");
    trackSkyCardShared({ shareMethod: "download" });
  };

  const share = async () => {
    if (!picture) return;
    if (canShareFile) {
      try {
        const file = new File([picture.blob], SKY_CARD_FILE, { type: "image/png" });
        await navigator.share({ files: [file], title: "My free days", text: `Find yours: ${SKY_SHARE_URL}` });
        trackSkyCardShared({ shareMethod: "native" });
        return;
      } catch (err) {
        // Closing the share sheet is a choice, not a failure.
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    download();
  };

  const { lead, unit } = skyCardLines(count);
  return (
    <>
      <Button ref={opener} variant="secondary" size="lg" fullWidth onClick={make} disabled={busy}
        style={{ minHeight: 54, background: "transparent", color: "#F4F2EA", borderColor: "rgba(244,242,234,.35)", fontWeight: 700 }}>
        {busy ? "Making your picture…" : "Save my sky"}
      </Button>
      {status === "failed" && !open && (
        <p role="status" style={{ margin: 0, fontSize: 13, color: MUTED, textAlign: "center" }}>Couldn’t make the picture. Try again.</p>
      )}
      {open && picture && (
        <div role="dialog" aria-modal="true" aria-label="Your sky picture" style={{
          position: "fixed", inset: 0, zIndex: 50, background: "#05060B", color: "#F4F2EA", fontFamily: FONT, colorScheme: "dark",
          display: "flex", justifyContent: "center", overflowY: "auto",
        }}>
          <div style={{ width: "100%", maxWidth: 430, padding: "28px 24px 24px", display: "flex", flexDirection: "column", gap: 14, alignItems: "stretch" }}>
            {/* A blob: picture made in this browser; next/image cannot optimise it. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={picture.url} alt={`Your sky: ${lead} ${count} ${unit} Find yours at untilfire.com`}
              style={{ width: "100%", maxHeight: "62vh", aspectRatio: "4 / 5", objectFit: "contain", borderRadius: 22, boxShadow: "0 0 0 1px rgba(255,255,255,.12)", background: "#000" }} />
            <p style={{ margin: 0, fontSize: 13, color: MUTED, textAlign: "center" }}>
              Shows your days only, never your money.
            </p>
            <Button variant="primary" size="lg" fullWidth onClick={share}
              style={{ minHeight: 54, fontSize: 17, fontWeight: 800, color: "#151719", borderColor: "transparent", background: "linear-gradient(180deg, #FFEDA8, #FFE58A)" }}>
              {canShareFile ? "Share" : "Download picture"}
            </Button>
            <p role="status" style={{ margin: 0, minHeight: 20, fontSize: 13, color: MINT, textAlign: "center", wordBreak: "break-all" }}>
              {status === "saved" ? `Saved. Share it with ${SKY_SHARE_URL}` : ""}
            </p>
            <button ref={closer} type="button" onClick={close}
              style={{ minHeight: 44, background: "none", border: 0, color: MUTED, font: `600 14px ${FONT}`, cursor: "pointer" }}>
              Continue
            </button>
          </div>
        </div>
      )}
    </>
  );
}
