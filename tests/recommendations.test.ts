
import { assert, describe, it } from 'vitest';

import {
  colorsWork,
  recommendOutfits
} from '../src/lib/recommendations';

import type { ClothingItem } from '../src/types';

const item = (
  id: string,
  category: ClothingItem['category'],
  color: string
): ClothingItem => ({
  id,
  name: id,
  category,
  subcategory:
    category === 'Tops'
      ? 'Shirts'
      : category === 'Bottoms'
        ? 'Jeans'
        : 'Sneakers',
  primaryColor: color,
  secondaryColors: [],
  brand: '',
  season: ['All-season'],
  occasions: [],
  image: new Blob(),
  notes: '',
  favorite: false,
  createdAt: '',
  updatedAt: ''
});

describe('local styling rules', () => {
  it('treats neutrals and matching colours as compatible', () => {
    assert.isTrue(colorsWork('black', 'red'));
    assert.isTrue(colorsWork('navy', 'navy'));
  });

  it('flags selected warm/cool clashes', () => {
    assert.isFalse(colorsWork('orange', 'purple'));
  });

  it('builds recommendations from available wardrobe pieces', () => {
    const result = recommendOutfits(
      [
        item('shirt', 'Tops', 'white'),
        item('jeans', 'Bottoms', 'blue'),
        item('shoe', 'Shoes', 'black')
      ],
      {
        occasion: 'Casual',
        season: 'Summer',
        style: 'Minimal',
        excluded: []
      },
      2
    );

    assert.isAbove(result.length, 0);
    assert.include(result[0].itemIds, 'shirt');
    assert.include(result[0].itemIds, 'jeans');
  });
});
