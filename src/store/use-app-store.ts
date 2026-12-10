import { create } from 'zustand';
export type Section = 'Home' | 'My Wardrobe' | 'Outfit Studio' | 'Saved Outfits' | 'Outfit Calendar' | 'Style Inspiration' | 'Outfit Generator' | 'Settings';
type AppState = { section: Section; setSection: (section: Section) => void; searchOpen: boolean; setSearchOpen: (open: boolean) => void };
export const useAppStore = create<AppState>(set => ({ section: 'Home', setSection: section => set({ section }), searchOpen: false, setSearchOpen: searchOpen => set({ searchOpen }) }));
