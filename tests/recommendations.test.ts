import { describe, expect, it } from 'vitest';
import { colorsWork, recommendOutfits } from '../src/lib/recommendations';
import type { ClothingItem } from '../src/types';
const item = (id: string, category: ClothingItem['category'], color: string): ClothingItem => ({ id, name: id, category, subcategory: category === 'Tops' ? 'Shirts' : category === 'Bottoms' ? 'Jeans' : 'Sneakers', primaryColor: color, secondaryColors: [], brand: '', season: ['All-season'], occasions: [], image: new Blob(), notes: '', favorite: false, createdAt: '', updatedAt: '' });
describe('local styling rules', () => {
  it('treats neutrals and matching colours as compatible', () => { expect(colorsWork('black', 'red')).toBe(true); expect(colorsWork('navy', 'navy')).toBe(true); });
  it('flags selected warm/cool clashes', () => { expect(colorsWork('orange', 'purple')).toBe(false); });
  it('builds recommendations from available wardrobe pieces', () => {
    const result = recommendOutfits([item('shirt', 'Tops', 'white'), item('jeans', 'Bottoms', 'blue'), item('shoe', 'Shoes', 'black')], { occasion: 'Casual', season: 'Summer', style: 'Minimal', excluded: [] }, 2);
    expect(result.length).toBeGreaterThan(0); expect(result[0].itemIds).toContain('shirt'); expect(result[0].itemIds).toContain('jeans');
  });
});
