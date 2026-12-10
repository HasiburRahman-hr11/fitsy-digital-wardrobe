import JSZip from 'jszip';
import { db } from './db';
import type { ClothingItem, Outfit, ScheduledOutfit } from '@/types';

type Backup = { version: 1; exportedAt: string; clothing: Omit<ClothingItem, 'image' | 'thumbnail'>[]; outfits: Outfit[]; schedule: ScheduledOutfit[]; images: Record<string, { image: string; imageType: string; thumbnail?: string; thumbnailType?: string }> };
const toBase64 = (blob: Blob) => new Promise<string>((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result).split(',')[1] ?? ''); r.onerror = reject; r.readAsDataURL(blob); });
const fromBase64 = (value: string, type = 'image/jpeg') => new Blob([Uint8Array.from(atob(value), c => c.charCodeAt(0))], { type });
export async function exportBackup() {
  const [clothing, outfits, schedule] = await Promise.all([db.clothing.toArray(), db.outfits.toArray(), db.schedule.toArray()]);
  const images: Backup['images'] = {};
  for (const item of clothing) images[item.id] = { image: await toBase64(item.image), imageType: item.image.type || 'image/jpeg', ...(item.thumbnail ? { thumbnail: await toBase64(item.thumbnail), thumbnailType: item.thumbnail.type || 'image/webp' } : {}) };
  const payload: Backup = { version: 1, exportedAt: new Date().toISOString(), clothing: clothing.map(({ image, thumbnail, ...rest }) => rest), outfits, schedule, images };
  const zip = new JSZip(); zip.file('fitsy-backup.json', JSON.stringify(payload));
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}
export async function importBackup(file: File) {
  const zip = await JSZip.loadAsync(file); const entry = zip.file('fitsy-backup.json');
  if (!entry) throw new Error('This ZIP does not contain a Fitsy backup.');
  const data = JSON.parse(await entry.async('text')) as Backup;
  if (data.version !== 1 || !Array.isArray(data.clothing) || !Array.isArray(data.outfits) || !Array.isArray(data.schedule) || !data.images) throw new Error('The backup format is invalid or unsupported.');
  const clothing: ClothingItem[] = data.clothing.map(item => {
    const image = data.images[item.id]?.image; if (!image) throw new Error(`Missing image for ${item.name}.`);
    return { ...item, image: fromBase64(image, data.images[item.id].imageType || 'image/jpeg'), ...(data.images[item.id]?.thumbnail ? { thumbnail: fromBase64(data.images[item.id].thumbnail!, data.images[item.id].thumbnailType || 'image/webp') } : {}) };
  });
  await db.transaction('rw', db.clothing, db.outfits, db.schedule, async () => {
    await db.clothing.bulkPut(clothing); await db.outfits.bulkPut(data.outfits); await db.schedule.bulkPut(data.schedule);
  });
  return { clothing: clothing.length, outfits: data.outfits.length, scheduled: data.schedule.length };
}
