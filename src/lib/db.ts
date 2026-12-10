
import Dexie, { type EntityTable } from 'dexie';
import type {
  ClothingItem,
  Outfit,
  ScheduledOutfit,
  UserSettings
} from '@/types';

class FitsyDatabase extends Dexie {
  clothing!: EntityTable<ClothingItem, 'id'>;
  outfits!: EntityTable<Outfit, 'id'>;
  schedule!: EntityTable<ScheduledOutfit, 'id'>;
  settings!: EntityTable<
    { id: 'profile'; value: UserSettings },
    'id'
  >;

  constructor() {
    super('fitsy-local-wardrobe');

    this.version(1).stores({
      clothing:
        'id, category, subcategory, primaryColor, favorite, createdAt, updatedAt, name, brand',
      outfits:
        'id, occasion, season, favorite, createdAt, updatedAt, name',
      schedule: 'id, outfitId, date',
      settings: 'id'
    });
  }
}

export const db = new FitsyDatabase();

export const defaultSettings: UserSettings = {
  displayName: 'Alex',
  preferredStyle: 'Minimal',
  preferredColors: ['#252525', '#EDE8DF'],
  theme: 'light'
};

export async function getSettings(): Promise<UserSettings> {
  return (await db.settings.get('profile'))?.value ?? defaultSettings;
}

export async function saveSettings(value: UserSettings): Promise<void> {
  await db.settings.put({
    id: 'profile',
    value
  });
}
