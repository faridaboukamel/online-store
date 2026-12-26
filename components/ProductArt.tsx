import type { ProductType } from "@/generated/prisma/enums";

export type ScentColors = { colorDeep: string; colorMid: string; colorPale: string };

/**
 * Product pictures are drawn, not photographed: one drawing per product type,
 * coloured by the scent. A product added in the admin panel gets its picture for free.
 * Leave `label` empty where the product name is already next to the picture.
 */
export function ProductArt({ type, scent, label, className }: {
  type: ProductType;
  scent: ScentColors & { nameAr: string };
  label: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 400 480" className={className} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} preserveAspectRatio="xMidYMid slice">
      <ProductScene type={type} scent={scent} />
    </svg>
  );
}

export function ProductScene({ type, scent }: { type: ProductType; scent: ScentColors & { nameAr: string } }) {
  const { colorDeep: deep, colorMid: mid, colorPale: pale } = scent;
  const Vessel = VESSELS[type];
  return (
    <>
      <rect width="400" height="480" fill={pale} />
      {/* Light falling through a tall slot in the wall */}
      <path d="M232 0 H330 V396 H232 Z" fill="#fff" opacity=".55" />
      <path d="M232 396 H330 L250 480 H120 Z" fill="#fff" opacity=".4" />
      <rect y="396" width="400" height="84" fill={mid} opacity=".28" />
      <Vessel deep={deep} mid={mid} pale={pale} nameAr={scent.nameAr} />
    </>
  );
}

type VesselProps = { deep: string; mid: string; pale: string; nameAr: string };

const air = { fill: "none", strokeLinecap: "round", strokeWidth: 10 } as const;

/** The scent name in Arabic, one word per line, centred on (x, y). */
function Label({ x, y, size = 24, fill, text }: { x: number; y: number; size?: number; fill: string; text: string }) {
  const words = text.split(" ");
  return words.map((word, line) => (
    <text key={word} x={x} y={y + (line - (words.length - 1) / 2) * size * 1.35} fill={fill} fontSize={size} textAnchor="middle" fontFamily="var(--font-display), 'Reem Kufi'" fontWeight="500">
      {word}
    </text>
  ));
}

function Candle({ deep, mid, pale, nameAr }: VesselProps) {
  return (
    <>
      <path d="M200 196 V150 Q200 118 232 118 H262 Q290 118 290 90 V-10" stroke={mid} opacity=".55" {...air} />
      <path d="M118 424 H282 L330 446 H150 Z" fill={deep} opacity=".18" />
      <rect x="112" y="236" width="176" height="190" rx="6" fill={deep} />
      <path d="M112 242 a6 6 0 0 1 6 -6 H150 V426 H118 a6 6 0 0 1 -6 -6 Z" fill="#fff" opacity=".14" />
      <ellipse cx="200" cy="237" rx="88" ry="15" fill={mid} />
      <ellipse cx="200" cy="239" rx="74" ry="10" fill={pale} />
      <path d="M200 240 V218" stroke="#1B2440" strokeWidth="4" />
      <path d="M200 174 C218 198 216 220 200 220 C184 220 182 198 200 174 Z" fill="#F5A300" />
      <rect x="146" y="294" width="108" height="78" fill={pale} />
      <Label x={200} y={341} fill={deep} text={nameAr} />
    </>
  );
}

function Diffuser({ deep, mid, pale, nameAr }: VesselProps) {
  return (
    <>
      <path d="M214 122 V84 Q214 56 242 56 H420" stroke={mid} opacity=".55" {...air} />
      {[-34, -17, 0, 15, 33].map((lean) => (
        <path key={lean} d={`M${200 + lean / 6} 300 L${200 + lean * 2} ${112 + Math.abs(lean)}`} stroke="#1B2440" strokeWidth="5" strokeLinecap="round" />
      ))}
      <path d="M136 424 H264 L312 446 H168 Z" fill={deep} opacity=".18" />
      <path d="M178 232 H222 V262 L268 300 V418 a8 8 0 0 1 -8 8 H140 a8 8 0 0 1 -8 -8 V300 L178 262 Z" fill={mid} />
      <path d="M132 330 H268 V418 a8 8 0 0 1 -8 8 H140 a8 8 0 0 1 -8 -8 Z" fill={deep} />
      <path d="M132 300 L150 285 V426 H140 a8 8 0 0 1 -8 -8 Z" fill="#fff" opacity=".18" />
      <rect x="172" y="222" width="56" height="16" rx="3" fill={deep} />
      <rect x="156" y="318" width="88" height="70" fill={pale} />
      <Label x={200} y={360} fill={deep} text={nameAr} />
    </>
  );
}

function Spray({ deep, mid, pale, nameAr }: VesselProps) {
  return (
    <>
      <path d="M160 180 H112 Q84 180 84 152 V120 Q84 92 56 92 H-20" stroke={mid} opacity=".55" {...air} />
      <path d="M140 424 H260 L306 446 H172 Z" fill={deep} opacity=".18" />
      <rect x="140" y="236" width="120" height="190" rx="8" fill={deep} />
      <path d="M148 236 H166 V426 H148 a8 8 0 0 1 -8 -8 V244 a8 8 0 0 1 8 -8 Z" fill="#fff" opacity=".14" />
      <rect x="180" y="206" width="40" height="32" fill={mid} />
      <path d="M172 164 H228 V208 H172 Z" fill="#1B2440" />
      <rect x="162" y="174" width="14" height="12" fill="#1B2440" />
      <rect x="156" y="292" width="88" height="84" fill={pale} />
      <Label x={200} y={341} fill={deep} text={nameAr} />
    </>
  );
}

function Incense({ deep, mid, pale, nameAr }: VesselProps) {
  return (
    <>
      <path d="M296 156 V122 Q296 94 268 94 H220 Q192 94 192 66 V-10" stroke={mid} opacity=".55" {...air} />
      <path d="M86 424 H214 L250 446 H116 Z" fill={deep} opacity=".18" />
      <rect x="82" y="216" width="120" height="210" rx="4" fill={deep} />
      <path d="M86 216 H106 V426 H86 a4 4 0 0 1 -4 -4 V220 a4 4 0 0 1 4 -4 Z" fill="#fff" opacity=".14" />
      <rect x="82" y="246" width="120" height="8" fill={mid} />
      <rect x="98" y="288" width="88" height="84" fill={pale} />
      <Label x={142} y={337} fill={deep} text={nameAr} />
      <path d="M262 412 L295 176" stroke="#1B2440" strokeWidth="5" strokeLinecap="round" />
      <circle cx="296" cy="170" r="6" fill="#F5A300" />
      <path d="M222 408 H322 L310 426 H234 Z" fill={mid} />
    </>
  );
}

const VESSELS: Record<ProductType, (props: VesselProps) => React.ReactNode> = {
  CANDLE: Candle,
  DIFFUSER: Diffuser,
  SPRAY: Spray,
  INCENSE: Incense,
};
