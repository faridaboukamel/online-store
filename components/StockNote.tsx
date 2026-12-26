export const LOW_STOCK = 5;

/** Says something only when the shopper needs to know. */
export function StockNote({ stock }: { stock: number }) {
  if (stock === 0) return <p className="font-medium text-henna">Sold out</p>;
  if (stock <= LOW_STOCK) return <p className="font-medium text-henna">Only {stock} left</p>;
  return null;
}
