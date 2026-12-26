import Link from "next/link";
import type { ScentColors } from "./ProductArt";

type Scent = ScentColors & { slug: string; name: string; room: string };

// Each room of the cut-away house: its outline and a few pieces of furniture.
const ROOMS: Record<string, { box: [x: number, y: number, w: number, h: number]; items: string }> = {
  Roof: { box: [250, 128, 510, 92], items: "M300 220 V184 H340 V220 Z M560 220 V170 H566 V178 H700 V170 H706 V220 H700 V184 H566 V220 Z" },
  Bedroom: { box: [250, 228, 250, 172], items: "M290 400 V338 H302 V362 H452 V400 Z M306 360 V346 H350 V360 Z" },
  Hall: { box: [508, 228, 252, 172], items: "M560 400 V350 H640 V400 H630 V360 H570 V400 Z M588 350 V322 H612 V350 Z M690 400 V300 H730 V400 Z" },
  Kitchen: { box: [250, 408, 210, 192], items: "M280 600 V530 H430 V600 Z M300 530 V504 H330 V530 Z M344 530 V494 H362 V530 Z M280 460 H430 V466 H280 Z" },
  "Living room": { box: [468, 408, 292, 192], items: "M490 600 V566 H738 V600 Z M490 566 V536 H520 V566 Z M540 566 V542 H600 V566 Z M612 566 V542 H672 V566 Z M708 566 V536 H738 V566 Z" },
  Courtyard: { box: [768, 408, 192, 192], items: "M800 600 V562 H850 V600 Z M820 562 V480 H828 V562 Z M824 500 C780 500 780 440 824 440 C870 440 870 500 824 500 Z" },
};

const UPPER_BREEZE = "M-1400 30 H170 Q196 30 196 56 V280 Q196 306 222 306 H734 Q768 306 768 272 V200 Q768 166 802 166 H1900";
const LOWER_BREEZE = "M196 280 V462 Q196 488 222 488 H892 Q930 488 930 450 V340 Q930 302 968 302 H1900";

/** The home page drawing: air caught by the tower passes through every room. */
export function HouseSection({ scents, linked = true }: { scents: Scent[]; linked?: boolean }) {
  return (
    <svg viewBox="100 -60 900 660" className="block w-full overflow-visible" aria-hidden="true">
      {/* Walls, tower and its sloped mouth */}
      <path d="M150 -6 L242 -58 V600 H150 Z M242 220 H768 V600 H242 Z M768 400 H968 V600 H768 Z" fill="#F4F6F3" />
      {scents.map((scent) => {
        const room = ROOMS[scent.room];
        if (!room) return null;
        const [x, y, width, height] = room.box;
        const openAir = scent.room === "Roof";
        const drawing = (
          <>
            <rect x={x} y={y} width={width} height={height} fill={openAir ? "transparent" : scent.colorDeep} />
            <path d={room.items} fill={openAir ? scent.colorDeep : scent.colorMid} opacity={openAir ? 1 : 0.7} className="room-items" />
            <text x={x + 14} y={y + 28} fill={openAir ? "#1B2440" : "#fff"} fontSize="17" className="max-sm:hidden">
              {scent.name}
            </text>
          </>
        );
        return linked ? (
          <Link key={scent.slug} href={`/shop?scent=${scent.slug}`} tabIndex={-1} className="room">{drawing}</Link>
        ) : (
          <g key={scent.slug}>{drawing}</g>
        );
      })}
      <path d="M160 0 L232 -40 V592 H160 Z" fill="#1B2440" />
      {/* The breeze */}
      <g fill="none" stroke="#F5A300" strokeWidth="13" strokeLinecap="round" className="pointer-events-none">
        <path d={UPPER_BREEZE} />
        <path d={LOWER_BREEZE} />
        <g className="breeze" stroke="#fff" strokeWidth="3" opacity=".85">
          <path d={UPPER_BREEZE} />
          <path d={LOWER_BREEZE} />
        </g>
      </g>
    </svg>
  );
}
