// Fictional catalogue for a fictional brand.
import type { ProductType } from "@/generated/prisma/enums";

export const scents = [
  {
    slug: "rooftop-jasmine", name: "Rooftop Jasmine", nameAr: "ياسمين السطح", room: "Roof", family: "Floral",
    story: "Laundry lines, warm tiles and the neighbour's jasmine after the sun has gone.",
    topNotes: "Orange blossom, green stem", heartNotes: "Night jasmine, rose water", baseNotes: "White musk, clean cotton",
    colorDeep: "#4C3A78", colorMid: "#A68FD0", colorPale: "#E6DEF3",
  },
  {
    slug: "salt-souk", name: "Salt Souk", nameAr: "سوق الملح", room: "Kitchen", family: "Fresh",
    story: "Sacks of coarse salt and black lime, stacked where the creek breeze reaches them.",
    topNotes: "Dried black lime, grapefruit peel", heartNotes: "Sea salt, coriander seed", baseNotes: "Driftwood, ambergris accord",
    colorDeep: "#1D4E6B", colorMid: "#5FA6C0", colorPale: "#D2E8EE",
  },
  {
    slug: "noon-shade", name: "Noon Shade", nameAr: "ظل الظهيرة", room: "Bedroom", family: "Green",
    story: "Shutters closed at midday, a fig tree pressed against the other side.",
    topNotes: "Fig leaf, bitter orange", heartNotes: "Neroli, green almond", baseNotes: "Cedar shutter, dry hay",
    colorDeep: "#4B5320", colorMid: "#A3A83F", colorPale: "#EAEBC6",
  },
  {
    slug: "majlis", name: "Majlis", nameAr: "مجلس", room: "Living room", family: "Woody",
    story: "Cardamom coffee, low cushions and oud smoke that stays after the guests leave.",
    topNotes: "Green cardamom, black coffee", heartNotes: "Oud, damask rose", baseNotes: "Amber resin, leather",
    colorDeep: "#4A1F2E", colorMid: "#A8483F", colorPale: "#F0D3C4",
  },
  {
    slug: "courtyard-rain", name: "Courtyard Rain", nameAr: "مطر الفناء", room: "Courtyard", family: "Green",
    story: "The one wet afternoon of the year, when the stone floor finally smells of something.",
    topNotes: "Crushed mint, cold air", heartNotes: "Wet stone, basil", baseNotes: "Vetiver, moss",
    colorDeep: "#1F5A4C", colorMid: "#5FA58C", colorPale: "#CFE6DA",
  },
  {
    slug: "low-dunes", name: "Low Dunes", nameAr: "كثبان", room: "Hall", family: "Spiced",
    story: "Saffron and warm sand, carried in on everyone's shoes from a winter camp.",
    topNotes: "Saffron, pink pepper", heartNotes: "Sandalwood, date syrup", baseNotes: "Tonka bean, warm sand accord",
    colorDeep: "#8A4B0F", colorMid: "#E8A33A", colorPale: "#FBE4B8",
  },
];

const about: Record<ProductType, { noun: string; size: string; priceFils: number; text: string }> = {
  CANDLE: {
    noun: "Candle", size: "220 g", priceFils: 14500,
    text: "Coconut and rapeseed wax with a cotton wick. Trim the wick to 5 mm and let the first burn reach the edge of the glass.",
  },
  DIFFUSER: {
    noun: "Reed Diffuser", size: "200 ml", priceFils: 18500,
    text: "Eight rattan reeds in an alcohol-free base. Turn the reeds once a week and keep the bottle out of direct sun.",
  },
  SPRAY: {
    noun: "Room Spray", size: "100 ml", priceFils: 9500,
    text: "A fine mist for curtains, cushions and the ten minutes before guests arrive. Test on a hidden corner of fabric first.",
  },
  INCENSE: {
    noun: "Incense", size: "30 sticks", priceFils: 6500,
    text: "Hand-length sticks with a clean ash. Rest one in a holder on a heatproof surface, near moving air.",
  },
};

// [scent, type, opening stock]
const range: [string, ProductType, number][] = [
  ["majlis", "CANDLE", 24], ["salt-souk", "DIFFUSER", 18], ["low-dunes", "INCENSE", 40], ["rooftop-jasmine", "SPRAY", 30],
  ["courtyard-rain", "CANDLE", 22], ["noon-shade", "DIFFUSER", 15], ["majlis", "INCENSE", 36], ["low-dunes", "CANDLE", 4],
  ["rooftop-jasmine", "CANDLE", 20], ["salt-souk", "SPRAY", 26], ["noon-shade", "CANDLE", 17], ["courtyard-rain", "DIFFUSER", 0],
  ["majlis", "DIFFUSER", 12], ["courtyard-rain", "SPRAY", 28], ["low-dunes", "DIFFUSER", 9], ["noon-shade", "SPRAY", 21],
];

export const products = range.map(([scentSlug, type, stock]) => {
  const scent = scents.find((s) => s.slug === scentSlug)!;
  const { noun, size, priceFils, text } = about[type];
  return {
    scentSlug, type, stock, size, priceFils,
    slug: `${scentSlug}-${noun.toLowerCase().replace(" ", "-")}`,
    name: `${scent.name} ${noun}`,
    description: text,
  };
});

// Sample orders so the admin panel has something to show. All people are invented.
export const sampleOrders = [
  { name: "Layan Sample", emirate: "Dubai", items: [["majlis-candle", 2], ["low-dunes-incense", 1]], steps: ["PAID", "PACKED", "SHIPPED", "DELIVERED"] },
  { name: "Omar Example", emirate: "Sharjah", items: [["salt-souk-reed-diffuser", 1]], steps: ["PAID", "PACKED", "SHIPPED"] },
  { name: "Priya Demo", emirate: "Abu Dhabi", items: [["rooftop-jasmine-room-spray", 2], ["noon-shade-candle", 1]], steps: ["PAID", "PACKED"] },
  { name: "Tom Placeholder", emirate: "Dubai", items: [["courtyard-rain-candle", 1]], steps: ["PAID"] },
  { name: "Mariam Testcase", emirate: "Ajman", items: [["majlis-reed-diffuser", 1], ["majlis-incense", 2]], steps: ["PAID"] },
  { name: "Jonas Mockup", emirate: "Fujairah", items: [["noon-shade-room-spray", 1]], steps: ["CANCELLED"] },
] as const;
