export const CATEGORIES = ['Tops', 'Bottoms', 'Shoes', 'Accessories', 'Other'] as const;
export type Category = typeof CATEGORIES[number];
export type Season = 'Spring' | 'Summer' | 'Autumn' | 'Winter' | 'All-season';
export type Occasion = 'Casual' | 'Formal' | 'Work' | 'Party' | 'Date' | 'Travel' | 'Sports';
export type ClothingItem = {
  id: string; name: string; category: Category; subcategory: string; primaryColor: string;
  secondaryColors: string[]; brand: string; season: Season[]; occasions: Occasion[];
  image: Blob; thumbnail?: Blob; notes: string; favorite: boolean; createdAt: string; updatedAt: string;
};
export type Outfit = {
  id: string; name: string; description: string; itemIds: string[]; occasion: Occasion | 'Everyday';
  season: Season | 'Any'; style: string; tags: string[]; favorite: boolean; createdAt: string; updatedAt: string;
};
export type ScheduledOutfit = { id: string; outfitId: string; date: string; notes: string; createdAt: string };
export type UserSettings = { displayName: string; preferredStyle: string; preferredColors: string[]; theme: 'light' };
export type OutfitSlot = 'Headwear' | 'Outerwear' | 'Top' | 'Bottom' | 'Footwear' | 'Accessories';
