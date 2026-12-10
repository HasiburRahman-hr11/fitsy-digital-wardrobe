import Dexie, { type Table } from 'dexie';
import type { ClothingItem, Outfit, ScheduledOutfit, UserSettings } from '@/types';

class FitsyDatabase extends Dexie {
  transaction(arg0: string, outfits: Table<Outfit, string>, schedule: Table<ScheduledOutfit, string>, arg3: () => Promise<void>) {
    throw new Error("Method not implemented.");
  }
  clothing!: Table<ClothingItem, string>;
  outfits!: Table<Outfit, string>;
  schedule!: Table<ScheduledOutfit, string>;
  settings!: Table<{ id: 'profile'; value: UserSettings }, string>;
  constructor() {
    super('fitsy-local-wardrobe');
    this.version(1).stores({
      clothing: 'id, category, subcategory, primaryColor, favorite, createdAt, updatedAt, name, brand',
      outfits: 'id, occasion, season, favorite, createdAt, updatedAt, name',
      schedule: 'id, outfitId, date', settings: 'id'
    });
  }
}
export const db = new FitsyDatabase();
export const defaultSettings: UserSettings = { displayName: 'Alex', preferredStyle: 'Minimal', preferredColors: ['#252525', '#EDE8DF'], theme: 'light' };
export async function getSettings() { return (await db.settings.get('profile'))?.value ?? defaultSettings; }
export async function saveSettings(value: UserSettings) { await db.settings.put({ id: 'profile', value }); }
