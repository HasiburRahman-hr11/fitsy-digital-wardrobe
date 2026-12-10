
import { db } from './db';
import type {
  ClothingItem,
  Outfit,
  ScheduledOutfit,
  Category,
  Season,
  Occasion
} from '@/types';

const now = () => new Date().toISOString();

const dateOffset = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const pieces: Array<{
  id: string;
  name: string;
  category: Category;
  subcategory: string;
  color: string;
  brand: string;
  season: Season[];
  occasions: Occasion[];
  favorite?: boolean;
  notes: string;
}> = [
  { id: 'demo-top-white-oxford', name: 'White Oxford Shirt', category: 'Tops', subcategory: 'Shirts', color: '#F4F1E9', brand: 'Northline', season: ['All-season'], occasions: ['Casual', 'Work', 'Formal'], favorite: true, notes: 'Crisp cotton shirt; versatile wardrobe staple.' },
  { id: 'demo-top-black-tee', name: 'Black Crew Neck Tee', category: 'Tops', subcategory: 'T-shirts', color: '#252525', brand: 'Common Form', season: ['All-season'], occasions: ['Casual', 'Date'], notes: 'Everyday heavyweight cotton tee.' },
  { id: 'demo-top-linen', name: 'Beige Linen Shirt', category: 'Tops', subcategory: 'Shirts', color: '#D8C7A8', brand: 'Atelier', season: ['Spring', 'Summer'], occasions: ['Casual', 'Travel', 'Date'], favorite: true, notes: 'Relaxed fit linen for warm days.' },
  { id: 'demo-top-navy-polo', name: 'Navy Polo Shirt', category: 'Tops', subcategory: 'Polos', color: '#283E57', brand: 'Northline', season: ['Spring', 'Summer', 'All-season'], occasions: ['Casual', 'Work', 'Date'], notes: 'Smart casual piqué polo.' },
  { id: 'demo-top-blue-shirt', name: 'Light Blue Dress Shirt', category: 'Tops', subcategory: 'Shirts', color: '#A9C6D9', brand: 'Crown & Row', season: ['All-season'], occasions: ['Work', 'Formal', 'Party'], notes: 'Tailored shirt for meetings and events.' },
  { id: 'demo-top-grey-knit', name: 'Grey Knit Sweater', category: 'Tops', subcategory: 'Sweaters', color: '#a69c8e', brand: 'Common Form', season: ['Autumn', 'Winter'], occasions: ['Casual', 'Work', 'Date'], notes: 'Soft mid-weight knit.' },
  { id: 'demo-top-cream-hoodie', name: 'Cream Everyday Hoodie', category: 'Tops', subcategory: 'Hoodies', color: '#ffffff', brand: 'Common Form', season: ['Autumn', 'Winter'], occasions: ['Casual', 'Travel', 'Sports'], notes: 'Comfortable relaxed layer.' },
  { id: 'demo-bottom-black-trouser', name: 'Black Tailored Trousers', category: 'Bottoms', subcategory: 'Trousers', color: '#252525', brand: 'Atelier', season: ['All-season'], occasions: ['Work', 'Formal', 'Party'], favorite: true, notes: 'Straight-leg tailored trousers.' },
  { id: 'demo-bottom-beige-chino', name: 'Beige Chinos', category: 'Bottoms', subcategory: 'Chinos', color: '#CBB995', brand: 'Northline', season: ['All-season'], occasions: ['Casual', 'Work', 'Date'], notes: 'Classic tapered chinos.' },
  { id: 'demo-bottom-jeans', name: 'Dark Indigo Jeans', category: 'Bottoms', subcategory: 'Jeans', color: '#283e57', brand: 'Denim Dept.', season: ['All-season'], occasions: ['Casual', 'Date', 'Travel'], favorite: true, notes: 'Dark wash, clean finish.' },
  { id: 'demo-bottom-grey-trouser', name: 'Grey Formal Trousers', category: 'Bottoms', subcategory: 'Trousers', color: '#777A7C', brand: 'Crown & Row', season: ['All-season'], occasions: ['Work', 'Formal'], notes: 'Lightly tapered formal trousers.' },
  { id: 'demo-bottom-olive-cargo', name: 'Olive Cargo Pants', category: 'Bottoms', subcategory: 'Trousers', color: '#68765B', brand: 'Fieldwork', season: ['Spring', 'Summer', 'Autumn'], occasions: ['Casual', 'Travel', 'Sports'], notes: 'Utility-inspired relaxed trousers.' },
  { id: 'demo-bottom-cream-linen', name: 'Cream Linen Trousers', category: 'Bottoms', subcategory: 'Trousers', color: '#E8DFC9', brand: 'Atelier', season: ['Spring', 'Summer'], occasions: ['Casual', 'Travel', 'Date'], notes: 'Airy summer trousers.' },
  { id: 'demo-shoe-white-sneaker', name: 'White Minimal Sneakers', category: 'Shoes', subcategory: 'Sneakers', color: '#ffffff', brand: 'Form Studio', season: ['All-season'], occasions: ['Casual', 'Travel', 'Date'], favorite: true, notes: 'Low-profile everyday sneakers.' },
  { id: 'demo-shoe-black-loafer', name: 'Black Leather Loafers', category: 'Shoes', subcategory: 'Formal shoes', color: '#252525', brand: 'Crown & Row', season: ['All-season'], occasions: ['Work', 'Formal', 'Party'], notes: 'Polished leather loafers.' },
  { id: 'demo-shoe-brown-boot', name: 'Brown Chelsea Boots', category: 'Shoes', subcategory: 'Boots', color: '#c58c91', brand: 'Wayfarer', season: ['Autumn', 'Winter'], occasions: ['Casual', 'Work', 'Date'], notes: 'Suede-look Chelsea boots.' },
  { id: 'demo-shoe-running', name: 'Grey Running Shoes', category: 'Shoes', subcategory: 'Sneakers', color: '#a69c8e', brand: 'Pace', season: ['All-season'], occasions: ['Casual', 'Sports'], notes: 'Cushioned trainers for active days.' },
  { id: 'demo-outer-black-jacket', name: 'Black Denim Jacket', category: 'Tops', subcategory: 'Jackets', color: '#252525', brand: 'Denim Dept.', season: ['Spring', 'Autumn', 'Winter'], occasions: ['Casual', 'Date'], notes: 'Structured denim layer.' },
  { id: 'demo-outer-beige-blazer', name: 'Beige Relaxed Blazer', category: 'Tops', subcategory: 'Blazers', color: '#a69c8e', brand: 'Atelier', season: ['All-season'], occasions: ['Work', 'Formal', 'Date'], notes: 'Unstructured blazer for elevated looks.' },
  { id: 'demo-outer-navy-bomber', name: 'Navy Bomber Jacket', category: 'Tops', subcategory: 'Jackets', color: '#283e57', brand: 'Fieldwork', season: ['Autumn', 'Winter'], occasions: ['Casual', 'Travel'], notes: 'Lightly padded bomber.' },
  { id: 'demo-accessory-black-belt', name: 'Black Leather Belt', category: 'Accessories', subcategory: 'Belts', color: '#252525', brand: 'Crown & Row', season: ['All-season'], occasions: ['Casual', 'Work', 'Formal'], notes: 'Simple matte buckle.' },
  { id: 'demo-accessory-brown-belt', name: 'Brown Leather Belt', category: 'Accessories', subcategory: 'Belts', color: '#c58c91', brand: 'Wayfarer', season: ['All-season'], occasions: ['Casual', 'Work', 'Formal'], notes: 'Warm brown leather.' },
  { id: 'demo-accessory-watch', name: 'Silver Minimal Watch', category: 'Accessories', subcategory: 'Watches', color: '#B9BDC1', brand: 'Meridian', season: ['All-season'], occasions: ['Casual', 'Work', 'Formal', 'Date'], favorite: true, notes: 'Clean silver dial and bracelet.' },
  { id: 'demo-accessory-sunglasses', name: 'Black Frame Sunglasses', category: 'Accessories', subcategory: 'Sunglasses', color: '#252525', brand: 'Form Studio', season: ['Spring', 'Summer'], occasions: ['Casual', 'Travel'], notes: 'Classic dark frame.' }
];

function illustration(
  name: string,
  category: Category,
  color: string
): Blob {
  const isShoe = category === 'Shoes';
  const isBottom = category === 'Bottoms';
  const isAccessory = category === 'Accessories';

  const garment = isShoe
    ? `<path d="M90 205 Q125 198 147 163 L172 176 Q180 193 220 202 Q238 208 238 225 L70 225 Q67 211 90 205Z" fill="${color}" stroke="#77716A" stroke-width="3"/><path d="M72 226H238" stroke="#B9AFA1" stroke-width="5"/>`
    : isBottom
      ? `<path d="M100 70H200L190 225H153L145 130L135 225H98Z" fill="${color}" stroke="#77716A" stroke-width="3"/><path d="M150 72V128" stroke="#77716A" stroke-width="3"/>`
      : isAccessory
        ? `<circle cx="150" cy="145" r="66" fill="none" stroke="${color}" stroke-width="22"/><circle cx="150" cy="145" r="37" fill="#F7F5F0" stroke="#77716A" stroke-width="3"/><path d="M150 111V145L174 158" fill="none" stroke="#77716A" stroke-width="4" stroke-linecap="round"/>`
        : `<path d="M112 62L82 78L48 125L77 145L96 119L91 225H209L204 119L223 145L252 125L218 78L188 62Q150 84 112 62Z" fill="${color}" stroke="#77716A" stroke-width="3"/><path d="M150 82V224" stroke="#77716A" stroke-width="2" opacity=".45"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" rx="22" fill="#F1EEE8"/><circle cx="238" cy="58" r="28" fill="#E5DED2"/><ellipse cx="150" cy="244" rx="92" ry="10" fill="#D9D2C7" opacity=".7"/>${garment}<text x="150" y="276" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" letter-spacing="1.2" fill="#77716A">${name.replace(/[&<>]/g, '').toUpperCase().slice(0, 30)}</text></svg>`;

  return new Blob([svg], { type: 'image/svg+xml' });
}

const outfitSpecs = [
  { id: 'demo-outfit-minimal-everyday', name: 'Everyday Minimalist', description: 'A clean, relaxed combination built around timeless neutrals.', itemIds: ['demo-top-white-oxford', 'demo-bottom-beige-chino', 'demo-shoe-white-sneaker', 'demo-accessory-watch'], occasion: 'Casual' as const, season: 'All-season' as const, style: 'Minimal', tags: ['Demo', 'Everyday'], favorite: true },
  { id: 'demo-outfit-office-classic', name: 'Office Classic', description: 'A polished office-ready look with crisp tailoring.', itemIds: ['demo-top-blue-shirt', 'demo-bottom-black-trouser', 'demo-shoe-black-loafer', 'demo-accessory-black-belt'], occasion: 'Work' as const, season: 'All-season' as const, style: 'Classic', tags: ['Demo', 'Office'], favorite: true },
  { id: 'demo-outfit-weekend', name: 'Weekend Streetwear', description: 'Easy layers, utility details and comfortable sneakers.', itemIds: ['demo-top-black-tee', 'demo-bottom-olive-cargo', 'demo-shoe-white-sneaker', 'demo-outer-black-jacket'], occasion: 'Casual' as const, season: 'Autumn' as const, style: 'Streetwear', tags: ['Demo', 'Weekend'], favorite: false },
  { id: 'demo-outfit-vacation', name: 'Summer Escape', description: 'Breathable linen pieces for warm-weather travel.', itemIds: ['demo-top-linen', 'demo-bottom-cream-linen', 'demo-shoe-white-sneaker', 'demo-accessory-sunglasses'], occasion: 'Travel' as const, season: 'Summer' as const, style: 'Smart Casual', tags: ['Demo', 'Vacation'], favorite: false },
  { id: 'demo-outfit-old-money', name: 'Quiet Luxury', description: 'Soft neutrals, understated accessories and refined proportions.', itemIds: ['demo-top-linen', 'demo-bottom-beige-chino', 'demo-shoe-brown-boot', 'demo-accessory-brown-belt', 'demo-accessory-watch'], occasion: 'Date' as const, season: 'Autumn' as const, style: 'Old Money', tags: ['Demo', 'Old Money'], favorite: true },
  { id: 'demo-outfit-winter', name: 'Winter Layers', description: 'A warm knit and dark denim balanced with rich brown footwear.', itemIds: ['demo-top-grey-knit', 'demo-bottom-jeans', 'demo-shoe-brown-boot', 'demo-outer-navy-bomber'], occasion: 'Casual' as const, season: 'Winter' as const, style: 'Scandinavian', tags: ['Demo', 'Winter'], favorite: false },
  { id: 'demo-outfit-formal', name: 'Evening Formal', description: 'A streamlined formal combination for dinners and events.', itemIds: ['demo-top-blue-shirt', 'demo-bottom-grey-trouser', 'demo-shoe-black-loafer', 'demo-accessory-watch'], occasion: 'Formal' as const, season: 'All-season' as const, style: 'Elegant', tags: ['Demo', 'Formal'], favorite: false },
  { id: 'demo-outfit-smart-casual', name: 'Smart Casual Friday', description: 'A navy polo and tailored chinos bridge work and weekend.', itemIds: ['demo-top-navy-polo', 'demo-bottom-beige-chino', 'demo-shoe-black-loafer', 'demo-accessory-brown-belt'], occasion: 'Work' as const, season: 'Spring' as const, style: 'Smart Casual', tags: ['Demo', 'Office'], favorite: false }
] as const;

export async function loadDemoData() {
  const stamp = now();

  const clothing: ClothingItem[] = pieces.map((piece) => {
    const image = illustration(
      piece.name,
      piece.category,
      piece.color
    );

    return {
      id: piece.id,
      name: piece.name,
      category: piece.category,
      subcategory: piece.subcategory,
      primaryColor: piece.color,
      secondaryColors: [],
      brand: piece.brand,
      season: piece.season,
      occasions: piece.occasions,
      image,
      thumbnail: image,
      notes: piece.notes,
      favorite: Boolean(piece.favorite),
      createdAt: stamp,
      updatedAt: stamp
    };
  });

  const outfits: Outfit[] = outfitSpecs.map((outfit) => ({
    ...outfit,
    itemIds: [...outfit.itemIds],
    tags: [...outfit.tags],
    createdAt: stamp,
    updatedAt: stamp
  }));

  const schedule: ScheduledOutfit[] = outfitSpecs
    .slice(0, 6)
    .map((outfit, index) => ({
      id: `demo-schedule-${index + 1}`,
      outfitId: outfit.id,
      date: dateOffset(index + 1),
      notes: [
        'Office presentation',
        'Coffee with friends',
        'Weekend plans',
        'Travel day',
        'Dinner reservation',
        'Evening walk'
      ][index],
      createdAt: stamp
    }));

  await db.transaction(
    'rw',
    db.clothing,
    db.outfits,
    db.schedule,
    async () => {
      await db.clothing.bulkPut(clothing);
      await db.outfits.bulkPut(outfits);
      await db.schedule.bulkPut(schedule);
    }
  );

  return {
    clothing: clothing.length,
    outfits: outfits.length,
    scheduled: schedule.length
  };
}
