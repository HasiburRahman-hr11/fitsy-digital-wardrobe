import type { ClothingItem, Occasion, Season } from '../types';

const neutral = ['black', 'white', 'cream', 'beige', 'grey', 'gray', 'navy', 'brown', 'charcoal', 'ivory'];
export function colorsWork(a = '', b = ''): boolean {
  const x = a.toLowerCase(), y = b.toLowerCase();
  if (!x || !y || x === y || neutral.some(n => x.includes(n) || y.includes(n))) return true;
  const warm = ['red', 'orange', 'yellow', 'rust', 'burgundy', 'olive'];
  const cool = ['blue', 'green', 'purple', 'teal', 'pink'];
  return !(warm.some(n => x.includes(n)) && cool.some(n => y.includes(n)) && !['navy', 'olive'].some(n => x.includes(n) || y.includes(n)));
}
export function recommendOutfits(items: ClothingItem[], filters: { occasion: Occasion; season: Season; excluded: string[]; style: string }, count = 3) {
  const usable = items.filter(i => !filters.excluded.includes(i.id) &&
    (filters.season === 'All-season' || i.season.includes('All-season') || i.season.includes(filters.season) || filters.season === 'Spring' && i.season.includes('Autumn')) &&
    (!i.occasions.length || i.occasions.includes(filters.occasion)));
  const choose = (category: string) => usable.filter(i => i.category === category);
  const tops = choose('Tops'), bottoms = choose('Bottoms'), shoes = choose('Shoes');
  const accessories = choose('Accessories');
  const results: { itemIds: string[]; reason: string }[] = [];
  for (let n = 0; n < Math.max(count * 5, 10) && results.length < count; n++) {
    const top = tops[(n * 3 + Math.floor(Math.random() * Math.max(tops.length, 1))) % Math.max(tops.length, 1)];
    const bottom = bottoms[(n * 2 + Math.floor(Math.random() * Math.max(bottoms.length, 1))) % Math.max(bottoms.length, 1)];
    const shoe = shoes.length ? shoes[(n + Math.floor(Math.random() * shoes.length)) % shoes.length] : undefined;
    if (!top && !bottom) break;
    if (top && bottom && !colorsWork(top.primaryColor, bottom.primaryColor)) continue;
    const selected = [top, bottom, shoe, accessories.length ? accessories[n % accessories.length] : undefined].filter(Boolean) as ClothingItem[];
    const itemIds = selected.map(i => i.id);
    if (results.some(r => r.itemIds.slice(0, 2).join() === itemIds.slice(0, 2).join())) continue;
    results.push({ itemIds, reason: `${filters.occasion} pieces selected for ${filters.season.toLowerCase()}, with a balanced ${filters.style.toLowerCase()} feel.` });
  }
  return results;
}
