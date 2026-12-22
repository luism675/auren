import { Avatar, Style } from "@dicebear/core";
import avataaarsNeutralDef from "@dicebear/styles/avataaars-neutral.json" with { type: "json" };
import crittersDef from "@dicebear/styles/critters.json" with { type: "json" };
import funEmojiDef from "@dicebear/styles/fun-emoji.json" with { type: "json" };

const ESTILOS: Record<string, Style> = {
  "fun-emoji": new Style(funEmojiDef),
  critters: new Style(crittersDef),
  "avataaars-neutral": new Style(avataaarsNeutralDef),
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const styleId = searchParams.get("style")?.trim() || "fun-emoji";
  const seed = (searchParams.get("seed")?.trim() || "auren").slice(0, 120);
  const rawSize = Number.parseInt(searchParams.get("size") ?? "96", 10);
  const size = Number.isFinite(rawSize) ? Math.min(256, Math.max(32, rawSize)) : 96;

  const style = ESTILOS[styleId] ?? ESTILOS["fun-emoji"]!;
  const svg = new Avatar(style, {
    seed,
    size,
    borderRadius: 50,
  }).toString();

  return new Response(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
