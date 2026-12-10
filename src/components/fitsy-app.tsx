"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  CloudDownload,
  Heart,
  House,
  Layers3,
  LayoutGrid,
  List,
  Menu,
  Plus,
  Search,
  Settings2,
  Shirt,
  Sparkles,
  Trash2,
  WandSparkles,
  X,
  ArrowUpRight,
  MoreHorizontal,
  CalendarPlus,
  Download,
  Upload,
  ImagePlus,
  Pencil,
  Copy,
  RotateCcw,
  Save,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, DragEvent, ReactNode } from "react";
import { db, getSettings, saveSettings } from "@/lib/db";
import { exportBackup, importBackup } from "@/lib/backup";
import { recommendOutfits } from "@/lib/recommendations";
import { loadDemoData } from "@/lib/demo-data";
import { useAppStore, type Section } from "@/store/use-app-store";
import type {
  ClothingItem,
  Outfit,
  Occasion,
  Season,
  Category,
  OutfitSlot,
  UserSettings,
  ScheduledOutfit,
} from "@/types";

const nav: { label: Section; icon: typeof House; hint?: string }[] = [
  { label: "Home", icon: House },
  { label: "My Wardrobe", icon: Shirt },
  { label: "Outfit Studio", icon: Layers3 },
  { label: "Saved Outfits", icon: Heart },
  { label: "Outfit Calendar", icon: CalendarDays },
  { label: "Outfit Generator", icon: WandSparkles },
  { label: "Style Inspiration", icon: Sparkles },
];
const categoryOptions: Record<Category, string[]> = {
  Tops: [
    "T-shirts",
    "Shirts",
    "Polos",
    "Sweaters",
    "Hoodies",
    "Jackets",
    "Blazers",
    "Coats",
  ],
  Bottoms: ["Jeans", "Trousers", "Chinos", "Shorts", "Skirts"],
  Shoes: ["Sneakers", "Formal shoes", "Boots", "Sandals", "Heels"],
  Accessories: ["Watches", "Bags", "Belts", "Hats", "Sunglasses", "Jewelry"],
  Other: ["Dresses", "Activewear", "Traditional wear", "Other clothing"],
};
const colors = [
  "#252525",
  "#ffffff",
  "#f2eee5",
  "#8d8b86",
  "#a9c6d9",
  "#921714",
  "#283e57",
  "#68765b",
  "#d1a36b",
  "#c58c91",
];
const occasions: Occasion[] = [
  "Casual",
  "Formal",
  "Work",
  "Party",
  "Date",
  "Travel",
  "Sports",
];
const seasons: Season[] = [
  "Spring",
  "Summer",
  "Autumn",
  "Winter",
  "All-season",
];
const styles = [
  "Minimal",
  "Streetwear",
  "Smart Casual",
  "Classic",
  "Sporty",
  "Elegant",
  "Old Money",
  "Scandinavian",
];
const slots: OutfitSlot[] = [
  "Headwear",
  "Outerwear",
  "Top",
  "Bottom",
  "Footwear",
  "Accessories",
];
const uid = () => crypto.randomUUID();
const niceDate = (date: string) =>
  new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const todayISO = () => new Date().toISOString().slice(0, 10);
const objectUrlCache = new WeakMap<Blob, string>();
const getObjectUrl = (blob: Blob) => {
  let url = objectUrlCache.get(blob);
  if (!url) {
    url = URL.createObjectURL(blob);
    objectUrlCache.set(blob, url);
  }
  return url;
};
const slotCategory: Record<OutfitSlot, string[]> = {
  Headwear: ["Hats"],
  Outerwear: ["Jackets", "Blazers", "Coats"],
  Top: ["T-shirts", "Shirts", "Polos", "Sweaters", "Hoodies"],
  Bottom: ["Jeans", "Trousers", "Chinos", "Shorts", "Skirts"],
  Footwear: ["Sneakers", "Formal shoes", "Boots", "Sandals", "Heels"],
  Accessories: ["Watches", "Bags", "Belts", "Sunglasses", "Jewelry"],
};

type Toast = { id: number; message: string; kind?: "success" | "error" };
type Draft = {
  name: string;
  category: Category;
  subcategory: string;
  primaryColor: string;
  brand: string;
  season: Season[];
  occasions: Occasion[];
  notes: string;
  favorite: boolean;
};
const blankDraft: Draft = {
  name: "",
  category: "Tops",
  subcategory: "T-shirts",
  primaryColor: "#252525",
  brand: "",
  season: ["All-season"],
  occasions: ["Casual"],
  notes: "",
  favorite: false,
};

export default function FitsyApp() {
  const section = useAppStore((s) => s.section);
  const setSection = useAppStore((s) => s.setSection);
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [schedule, setSchedule] = useState<ScheduledOutfit[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    displayName: "Alex",
    preferredStyle: "Minimal",
    preferredColors: ["#252525", "#EDE8DF"],
    theme: "light",
  });
  const [ready, setReady] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(blankDraft);
  const [file, setFile] = useState<File | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterColor, setFilterColor] = useState("All");
  const [filterSeason, setFilterSeason] = useState("All");
  const [filterOccasion, setFilterOccasion] = useState("All");
  const [sort, setSort] = useState("newest");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [toast, setToast] = useState<Toast | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [detailItem, setDetailItem] = useState<ClothingItem | null>(null);
  const [studioSlots, setStudioSlots] = useState<
    Partial<Record<OutfitSlot, string>>
  >({});
  const [studioName, setStudioName] = useState("");
  const [studioOccasion, setStudioOccasion] = useState<Occasion | "Everyday">(
    "Everyday",
  );
  const [studioSeason, setStudioSeason] = useState<Season | "Any">("Any");
  const [studioStyle, setStudioStyle] = useState("Minimal");
  const [studioDescription, setStudioDescription] = useState("");
  const [editingOutfitId, setEditingOutfitId] = useState<string | null>(null);
  const [pickerSlot, setPickerSlot] = useState<OutfitSlot>("Top");
  const [generatorOccasion, setGeneratorOccasion] =
    useState<Occasion>("Casual");
  const [generatorSeason, setGeneratorSeason] = useState<Season>("All-season");
  const [generatorStyle, setGeneratorStyle] = useState("Minimal");
  const [recommendations, setRecommendations] = useState<
    { itemIds: string[]; reason: string }[]
  >([]);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [calendarMonth, setCalendarMonth] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [scheduleOutfitId, setScheduleOutfitId] = useState("");
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [outfitDetail, setOutfitDetail] = useState<Outfit | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [inspirationStyle, setInspirationStyle] = useState("All");
  const fileRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    const [c, o, s, p] = await Promise.all([
      db.clothing.orderBy("createdAt").reverse().toArray(),
      db.outfits.orderBy("updatedAt").reverse().toArray(),
      db.schedule.toArray(),
      getSettings(),
    ]);
    setItems(c);
    setOutfits(o);
    setSchedule(s);
    setSettings(p);
    setReady(true);
  }, []);
  useEffect(() => {
    refresh().catch(() => {
      setReady(true);
      notify("Could not open local wardrobe storage.", "error");
    });
  }, [refresh]);
  const notify = (message: string, kind: Toast["kind"] = "success") => {
    setToast({ id: Date.now(), message, kind });
    window.setTimeout(() => setToast(null), 3200);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "s" &&
        section === "Outfit Studio"
      ) {
        e.preventDefault();
        void saveStudio();
      }
      if (e.key === "Escape") {
        setAddOpen(false);
        setSearchOpen(false);
        setDetailItem(null);
        setOutfitDetail(null);
        setScheduleOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const imageUrl = getObjectUrl;
  const filteredItems = useMemo(() => {
    const q = query.toLowerCase().trim();
    return items
      .filter(
        (i) =>
          (filterCategory === "All" || i.category === filterCategory) &&
          (filterColor === "All" || i.primaryColor === filterColor) &&
          (filterSeason === "All" ||
            i.season.includes(filterSeason as Season)) &&
          (filterOccasion === "All" ||
            i.occasions.includes(filterOccasion as Occasion)) &&
          (!q ||
            [i.name, i.brand, i.category, i.subcategory].some((v) =>
              v.toLowerCase().includes(q),
            )),
      )
      .sort((a, b) =>
        sort === "oldest"
          ? a.createdAt.localeCompare(b.createdAt)
          : sort === "name"
            ? a.name.localeCompare(b.name)
            : sort === "favorites"
              ? Number(b.favorite) - Number(a.favorite)
              : a.createdAt.localeCompare(b.createdAt) * -1,
      );
  }, [items, query, filterCategory, filterColor, filterSeason, sort]);
  const usedCount = (id: string) =>
    outfits.filter((o) => o.itemIds.includes(id)).length;
  const selectedStudioItems = slots
    .map((slot) => ({
      slot,
      item: items.find((i) => i.id === studioSlots[slot]),
    }))
    .filter((x) => x.item) as { slot: OutfitSlot; item: ClothingItem }[];
  const getOutfitItems = (outfit: Outfit) =>
    outfit.itemIds
      .map((id) => items.find((i) => i.id === id))
      .filter(Boolean) as ClothingItem[];
  const openAdd = (item?: ClothingItem) => {
    setEditId(item?.id ?? null);
    setFile(null);
    setDraft(
      item
        ? {
            name: item.name,
            category: item.category,
            subcategory: item.subcategory,
            primaryColor: item.primaryColor,
            brand: item.brand,
            season: item.season,
            occasions: item.occasions,
            notes: item.notes,
            favorite: item.favorite,
          }
        : blankDraft,
    );
    setAddOpen(true);
  };
  const saveClothing = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim())
      return notify("Give this piece a name first.", "error");
    if (!editId && !file)
      return notify("Choose a photo for your wardrobe piece.", "error");
    if (
      file &&
      (!["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 12 * 1024 * 1024)
    )
      return notify("Use a JPG, PNG or WebP image under 12 MB.", "error");
    try {
      const existing = editId ? await db.clothing.get(editId) : undefined;
      if (editId && !existing)
        return notify(
          "This wardrobe piece could not be found. Please try again.",
          "error",
        );
      const image = file ? await compressImage(file) : existing!.image;
      const thumbnail = file
        ? await compressImage(file, 480, 0.78)
        : existing?.thumbnail;
      const now = new Date().toISOString();
      const record: ClothingItem = {
        id: editId ?? uid(),
        ...draft,
        name: draft.name.trim(),
        secondaryColors: existing?.secondaryColors ?? [],
        image,
        ...(thumbnail ? { thumbnail } : {}),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      await db.clothing.put(record);
      setAddOpen(false);
      setDetailItem(null);
      await refresh();
      notify(editId ? "Wardrobe piece updated." : "Added to your wardrobe.");
    } catch {
      notify(
        "Could not save this photo. Check available browser storage and try a smaller image.",
        "error",
      );
    }
  };
  const deleteClothing = async (item: ClothingItem) => {
    if (!window.confirm(`Remove “${item.name}” from your wardrobe?`)) return;
    await db.clothing.delete(item.id);
    setStudioSlots((s) =>
      Object.fromEntries(Object.entries(s).filter(([, id]) => id !== item.id)),
    );
    await refresh();
    setDetailItem(null);
    notify("Piece removed. Saved outfits will gracefully skip it.");
  };
  const toggleFavoriteItem = async (item: ClothingItem) => {
    await db.clothing.update(item.id, {
      favorite: !item.favorite,
      updatedAt: new Date().toISOString(),
    });
    await refresh();
  };
  const duplicateClothing = async (item: ClothingItem) => {
    const now = new Date().toISOString();
    await db.clothing.add({
      ...item,
      id: uid(),
      name: `${item.name} copy`,
      favorite: false,
      createdAt: now,
      updatedAt: now,
    });
    await refresh();
    setDetailItem(null);
    notify("Wardrobe piece duplicated.");
  };
  const openStudio = (outfit?: Outfit) => {
    setStudioSlots(outfit ? mapItemsToSlots(getOutfitItems(outfit)) : {});
    setStudioName(outfit?.name ?? "");
    setStudioDescription(outfit?.description ?? "");
    setStudioOccasion(outfit?.occasion ?? "Everyday");
    setStudioSeason(outfit?.season ?? "Any");
    setStudioStyle(outfit?.style ?? settings.preferredStyle);
    setEditingOutfitId(outfit?.id ?? null);
    setSection("Outfit Studio");
    setOutfitDetail(null);
  };
  function mapItemsToSlots(selected: ClothingItem[]) {
    const result: Partial<Record<OutfitSlot, string>> = {};
    for (const item of selected) {
      const slot =
        slots.find((s) => slotCategory[s].includes(item.subcategory)) ??
        (item.category === "Tops"
          ? "Top"
          : item.category === "Bottoms"
            ? "Bottom"
            : item.category === "Shoes"
              ? "Footwear"
              : item.category === "Accessories"
                ? "Accessories"
                : undefined);
      if (slot && !result[slot]) result[slot] = item.id;
    }
    return result;
  }
  const saveStudio = async () => {
    const itemIds = slots
      .map((s) => studioSlots[s])
      .filter(Boolean) as string[];
    if (!itemIds.length)
      return notify("Add at least one piece to your outfit.", "error");
    const now = new Date().toISOString();
    const record: Outfit = {
      id: editingOutfitId ?? uid(),
      name: studioName.trim() || "Untitled look",
      description: studioDescription,
      itemIds,
      occasion: studioOccasion,
      season: studioSeason,
      style: studioStyle,
      tags: [],
      favorite: false,
      createdAt:
        outfits.find((o) => o.id === editingOutfitId)?.createdAt ?? now,
      updatedAt: now,
    };
    await db.outfits.put(record);
    await refresh();
    setEditingOutfitId(record.id);
    notify("Your look has been saved.");
  };
  const duplicateOutfit = async (outfit: Outfit) => {
    const now = new Date().toISOString();
    await db.outfits.add({
      ...outfit,
      id: uid(),
      name: `${outfit.name} copy`,
      favorite: false,
      createdAt: now,
      updatedAt: now,
    });
    await refresh();
    notify("Outfit duplicated.");
  };
  const deleteOutfit = async (outfit: Outfit) => {
    if (!window.confirm(`Delete “${outfit.name}”?`)) return;
    await db.transaction("rw", db.outfits, db.schedule, async () => {
      await db.outfits.delete(outfit.id);
      await db.schedule.where("outfitId").equals(outfit.id).delete();
    });
    await refresh();
    setOutfitDetail(null);
    notify("Outfit deleted.");
  };
  const toggleOutfitFavorite = async (outfit: Outfit) => {
    await db.outfits.update(outfit.id, {
      favorite: !outfit.favorite,
      updatedAt: new Date().toISOString(),
    });
    await refresh();
  };
  const generate = () => {
    const results = recommendOutfits(
      items,
      {
        occasion: generatorOccasion,
        season: generatorSeason,
        style: generatorStyle,
        excluded,
      },
      3,
    );
    setRecommendations(results);
    if (!results.length)
      notify("Add a few tops and bottoms to unlock outfit ideas.", "error");
  };
  const saveRecommendation = async (r: {
    itemIds: string[];
    reason: string;
  }) => {
    const now = new Date().toISOString();
    await db.outfits.add({
      id: uid(),
      name: `${generatorStyle} ${generatorOccasion.toLowerCase()} look`,
      description: r.reason,
      itemIds: r.itemIds,
      occasion: generatorOccasion,
      season: generatorSeason,
      style: generatorStyle,
      tags: ["Generated"],
      favorite: false,
      createdAt: now,
      updatedAt: now,
    });
    await refresh();
    notify("Recommendation saved to your looks.");
  };
  const scheduleSave = async () => {
    if (!scheduleOutfitId)
      return notify("Choose an outfit to schedule.", "error");
    await db.schedule.add({
      id: uid(),
      outfitId: scheduleOutfitId,
      date: selectedDate,
      notes: "",
      createdAt: new Date().toISOString(),
    });
    await refresh();
    setScheduleOpen(false);
    notify("Outfit added to your calendar.");
  };
  const removeSchedule = async (entry: ScheduledOutfit) => {
    await db.schedule.delete(entry.id);
    await refresh();
    notify("Calendar plan removed.");
  };
  const seedDemo = async () => {
    if (
      !window.confirm(
        "Load Fitsy sample wardrobe data? This adds or refreshes the built-in demo items, outfits and calendar entries. Your other records and preferences will remain untouched.",
      )
    )
      return;
    try {
      const result = await loadDemoData();
      await refresh();
      notify(
        `Demo data loaded: ${result.clothing} clothing pieces, ${result.outfits} outfits and ${result.scheduled} calendar plans.`,
      );
    } catch {
      notify(
        "Could not load demo data. Please check browser storage and try again.",
        "error",
      );
    }
  };
  const backup = async () => {
    try {
      const blob = await exportBackup();
      downloadBlob(blob, `fitsy-backup-${todayISO()}.zip`);
      notify("Your wardrobe backup is ready.");
    } catch {
      notify(
        "Backup could not be created. Check available browser storage.",
        "error",
      );
    }
  };
  const restore = async (f?: File) => {
    if (!f) return;
    if (
      !window.confirm(
        "Import this backup? Matching IDs will be updated; other existing wardrobe data will remain.",
      )
    )
      return;
    try {
      const result = await importBackup(f);
      await refresh();
      notify(
        `Restored ${result.clothing} pieces and ${result.outfits} outfits.`,
      );
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Backup could not be imported.",
        "error",
      );
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  };
  const updateSettings = async (next: UserSettings) => {
    setSettings(next);
    await saveSettings(next);
    notify("Preferences saved.");
  };

  if (!ready)
    return (
      <div className="boot-screen">
        <div className="brand-mark">f.</div>
        <span>Opening your wardrobe</span>
      </div>
    );
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark">f.</div>
          <div>
            <span className="brand-name">fitsy</span>
            <span className="brand-caption">YOUR DIGITAL WARDROBE</span>
          </div>
          <button
            className="icon-button mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>
        <div className="side-label">YOUR SPACE</div>
        <nav className="side-nav">
          {nav.map((n) => (
            <button
              key={n.label}
              className={`nav-link ${section === n.label ? "active" : ""}`}
              onClick={() => {
                setSection(n.label);
                setMobileMenu(false);
              }}
            >
              <n.icon size={18} strokeWidth={1.7} />
              <span>{n.label}</span>
              {n.label === "My Wardrobe" && items.length > 0 && (
                <small>{items.length}</small>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card">
            <div className="privacy-icon">
              <Layers3 size={17} />
            </div>
            <div>
              <strong>Your wardrobe, private.</strong>
              <p>Everything stays on this device.</p>
            </div>
            <Check size={15} className="privacy-check" />
          </div>
          <button
            className={`nav-link ${section === "Settings" ? "active" : ""}`}
            onClick={() => {
              setSection("Settings");
              setMobileMenu(false);
            }}
          >
            <Settings2 size={18} />
            <span>Settings</span>
          </button>
          <div className="profile-row">
            <div className="avatar">
              {settings.displayName.slice(0, 1).toUpperCase() || "A"}
            </div>
            <div className="profile-copy">
              <strong>{settings.displayName || "Your profile"}</strong>
              <span>Personal wardrobe</span>
            </div>
            <MoreHorizontal size={18} className="muted-icon" />
          </div>
        </div>
      </aside>
      {mobileMenu && (
        <button
          className="sidebar-scrim"
          onClick={() => setMobileMenu(false)}
          aria-label="Close navigation"
        />
      )}
      <main className="main-area">
        <header className="topbar">
          <button
            className="icon-button menu-toggle"
            onClick={() => setMobileMenu(true)}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumbs">
            Your space <span>/</span> <strong>{section}</strong>
          </div>
          <div className="top-actions">
            <button
              className="search-trigger"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={16} />
              <span>Search anything</span>
              <kbd>⌘ K</kbd>
            </button>
            <button
              className="icon-button top-add"
              onClick={() => openAdd()}
              aria-label="Add clothing"
            >
              <Plus size={19} />
            </button>
            <div className="avatar avatar-small">
              {settings.displayName.slice(0, 1).toUpperCase() || "A"}
            </div>
          </div>
        </header>
        <div className="page-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
            >
              {section === "Home" && (
                <HomePage
                  settings={settings}
                  items={items}
                  outfits={outfits}
                  schedule={schedule}
                  imageUrl={imageUrl}
                  onAdd={() => openAdd()}
                  onStudio={() => openStudio()}
                  onNavigate={setSection}
                  onOpenItem={setDetailItem}
                  onOpenOutfit={setOutfitDetail}
                />
              )}
              {section === "My Wardrobe" && (
                <WardrobePage
                  items={filteredItems}
                  allItems={items}
                  total={items.length}
                  query={query}
                  setQuery={setQuery}
                  category={filterCategory}
                  setCategory={setFilterCategory}
                  occasion={filterOccasion}
                  setOccasion={setFilterOccasion}
                  color={filterColor}
                  setColor={setFilterColor}
                  season={filterSeason}
                  setSeason={setFilterSeason}
                  sort={sort}
                  setSort={setSort}
                  view={view}
                  setView={setView}
                  imageUrl={imageUrl}
                  onAdd={() => openAdd()}
                  onOpen={setDetailItem}
                  onFavorite={toggleFavoriteItem}
                />
              )}
              {section === "Outfit Studio" && (
                <StudioPage
                  items={items}
                  selected={studioSlots}
                  setSelected={setStudioSlots}
                  name={studioName}
                  setName={setStudioName}
                  description={studioDescription}
                  setDescription={setStudioDescription}
                  occasion={studioOccasion}
                  setOccasion={setStudioOccasion}
                  season={studioSeason}
                  setSeason={setStudioSeason}
                  style={studioStyle}
                  setStyle={setStudioStyle}
                  pickerSlot={pickerSlot}
                  setPickerSlot={setPickerSlot}
                  selectedItems={selectedStudioItems}
                  imageUrl={imageUrl}
                  onSave={saveStudio}
                  onClear={() => {
                    setStudioSlots({});
                    setEditingOutfitId(null);
                    setStudioName("");
                  }}
                  onOpenItem={setDetailItem}
                  editing={!!editingOutfitId}
                />
              )}
              {section === "Saved Outfits" && (
                <SavedPage
                  outfits={outfits}
                  getItems={getOutfitItems}
                  imageUrl={imageUrl}
                  onOpen={setOutfitDetail}
                  onCreate={() => openStudio()}
                  onFavorite={toggleOutfitFavorite}
                  onDuplicate={duplicateOutfit}
                />
              )}
              {section === "Outfit Calendar" && (
                <CalendarPage
                  month={calendarMonth}
                  setMonth={setCalendarMonth}
                  selectedDate={selectedDate}
                  setSelectedDate={setSelectedDate}
                  schedule={schedule}
                  outfits={outfits}
                  getItems={getOutfitItems}
                  imageUrl={imageUrl}
                  onAdd={() => setScheduleOpen(true)}
                  onOpen={setOutfitDetail}
                  onRemove={removeSchedule}
                />
              )}
              {section === "Outfit Generator" && (
                <GeneratorPage
                  items={items}
                  recommendations={recommendations}
                  occasion={generatorOccasion}
                  setOccasion={setGeneratorOccasion}
                  season={generatorSeason}
                  setSeason={setGeneratorSeason}
                  style={generatorStyle}
                  setStyle={setGeneratorStyle}
                  excluded={excluded}
                  setExcluded={setExcluded}
                  onGenerate={generate}
                  onSave={saveRecommendation}
                  onOpen={(r: any) => {
                    const outfit: Outfit = {
                      id: uid(),
                      name: `${generatorStyle} ${generatorOccasion} look`,
                      description: r.reason,
                      itemIds: r.itemIds,
                      occasion: generatorOccasion,
                      season: generatorSeason,
                      style: generatorStyle,
                      tags: [],
                      favorite: false,
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                    };
                    openStudio(outfit);
                  }}
                  imageUrl={imageUrl}
                />
              )}
              {section === "Style Inspiration" && (
                <InspirationPage
                  selected={inspirationStyle}
                  setSelected={setInspirationStyle}
                  onApply={(s) => {
                    setGeneratorStyle(s);
                    setSection("Outfit Generator");
                    notify(
                      `${s} style selected. Generate a look from your wardrobe.`,
                    );
                  }}
                />
              )}
              {section === "Settings" && (
                <SettingsPage
                  settings={settings}
                  onSave={updateSettings}
                  onBackup={backup}
                  onRestore={() => importRef.current?.click()}
                  onLoadDemo={seedDemo}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <input
        ref={importRef}
        type="file"
        accept=".zip,application/zip"
        hidden
        onChange={(e) => void restore(e.target.files?.[0])}
      />
      <AnimatePresence>
        {addOpen && (
          <Modal
            onClose={() => setAddOpen(false)}
            title={editId ? "Edit wardrobe piece" : "Add to your wardrobe"}
          >
            <form className="item-form" onSubmit={saveClothing}>
              <div
                className="upload-area"
                onClick={() => fileRef.current?.click()}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
                {file ? (
                  <div className="file-selected">
                    <ImagePlus size={20} />
                    <span>{file.name}</span>
                    <small>Click to replace</small>
                  </div>
                ) : (
                  <>
                    <div className="upload-icon">
                      <ImagePlus size={20} />
                    </div>
                    <strong>
                      {editId ? "Replace photo" : "Upload a clothing photo"}
                    </strong>
                    <span>JPG, PNG or WebP · up to 12 MB</span>
                  </>
                )}
              </div>
              <div className="form-grid">
                <label className="field full">
                  Piece name
                  <input
                    required
                    value={draft.name}
                    onChange={(e) =>
                      setDraft({ ...draft, name: e.target.value })
                    }
                    placeholder="e.g. Relaxed linen shirt"
                  />
                </label>
                <label className="field">
                  Category
                  <select
                    value={draft.category}
                    onChange={(e) => {
                      const category = e.target.value as Category;
                      setDraft({
                        ...draft,
                        category,
                        subcategory: categoryOptions[category][0],
                      });
                    }}
                  >
                    {Object.keys(categoryOptions).map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Type
                  <select
                    value={draft.subcategory}
                    onChange={(e) =>
                      setDraft({ ...draft, subcategory: e.target.value })
                    }
                  >
                    {categoryOptions[draft.category].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Brand
                  <input
                    value={draft.brand}
                    onChange={(e) =>
                      setDraft({ ...draft, brand: e.target.value })
                    }
                    placeholder="Optional"
                  />
                </label>
                <label className="field">
                  Season
                  <select
                    value={draft.season[0] ?? "All-season"}
                    onChange={(e) =>
                      setDraft({ ...draft, season: [e.target.value as Season] })
                    }
                  >
                    {seasons.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="field">
                <span className="field-label">Main colour</span>
                <div className="color-picker">
                  {colors.map((c) => (
                    <button
                      type="button"
                      key={c}
                      className={`color-swatch ${draft.primaryColor === c ? "chosen" : ""}`}
                      style={{ background: c }}
                      onClick={() => setDraft({ ...draft, primaryColor: c })}
                      aria-label={`Choose ${c}`}
                    />
                  ))}
                </div>
              </div>
              <div className="field">
                <span className="field-label">Works for</span>
                <div className="chip-select">
                  {occasions.map((o) => (
                    <button
                      type="button"
                      key={o}
                      className={draft.occasions.includes(o) ? "selected" : ""}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          occasions: draft.occasions.includes(o)
                            ? draft.occasions.filter((x) => x !== o)
                            : [...draft.occasions, o],
                        })
                      }
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
              <label className="field">
                Notes
                <textarea
                  rows={2}
                  value={draft.notes}
                  onChange={(e) =>
                    setDraft({ ...draft, notes: e.target.value })
                  }
                  placeholder="Fit, fabric, care notes…"
                />
              </label>
              <label className="check-line">
                <input
                  type="checkbox"
                  checked={draft.favorite}
                  onChange={(e) =>
                    setDraft({ ...draft, favorite: e.target.checked })
                  }
                />{" "}
                Add to favourites
              </label>
              <div className="modal-actions">
                <button
                  type="button"
                  className="button button-quiet"
                  onClick={() => setAddOpen(false)}
                >
                  Cancel
                </button>
                <button className="button button-dark" type="submit">
                  <Plus size={16} />
                  {editId ? "Save changes" : "Add piece"}
                </button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {detailItem && (
          <Modal onClose={() => setDetailItem(null)} title="Piece details">
            <div className="item-detail">
              <div className="detail-photo">
                <img src={imageUrl(detailItem.image)} alt={detailItem.name} />
              </div>
              <div className="detail-info">
                <span className="eyebrow">
                  {detailItem.category} / {detailItem.subcategory}
                </span>
                <h2>{detailItem.name}</h2>
                <p className="detail-brand">
                  {detailItem.brand || "No brand added"}
                </p>
                <div className="detail-color">
                  <i style={{ background: detailItem.primaryColor }} />
                  {detailItem.primaryColor}
                </div>
                <div className="detail-meta">
                  <span>Season</span>
                  <strong>{detailItem.season.join(", ")}</strong>
                  <span>Occasions</span>
                  <strong>{detailItem.occasions.join(", ") || "Any"}</strong>
                  <span>In outfits</span>
                  <strong>{usedCount(detailItem.id)} saved looks</strong>
                </div>
                {detailItem.notes && (
                  <p className="detail-notes">{detailItem.notes}</p>
                )}
                <div className="modal-actions">
                  <button
                    className="button button-quiet"
                    onClick={() => deleteClothing(detailItem)}
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                  <button
                    className="button button-outline"
                    onClick={() => duplicateClothing(detailItem)}
                  >
                    <Copy size={15} /> Duplicate
                  </button>
                  <button
                    className="button button-dark"
                    onClick={() => {
                      setDetailItem(null);
                      openAdd(detailItem);
                    }}
                  >
                    <Pencil size={15} /> Edit piece
                  </button>
                </div>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {outfitDetail && (
          <Modal onClose={() => setOutfitDetail(null)} title="Your look">
            <OutfitDetail
              outfit={outfitDetail}
              items={getOutfitItems(outfitDetail)}
              imageUrl={imageUrl}
              onExport={() =>
                void exportOutfitImage(
                  outfitDetail,
                  getOutfitItems(outfitDetail),
                )
              }
              onEdit={() => openStudio(outfitDetail)}
              onDelete={() => deleteOutfit(outfitDetail)}
              onSchedule={() => {
                setScheduleOutfitId(outfitDetail.id);
                setOutfitDetail(null);
                setScheduleOpen(true);
              }}
            />
          </Modal>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {scheduleOpen && (
          <Modal onClose={() => setScheduleOpen(false)} title="Plan this look">
            <div className="schedule-form">
              <p>
                Choose a day to make getting dressed one less thing to think
                about.
              </p>
              <label className="field">
                Date
                <input
                  type="date"
                  value={selectedDate}
                  min={todayISO()}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </label>
              <label className="field">
                Outfit
                <select
                  value={scheduleOutfitId}
                  onChange={(e) => setScheduleOutfitId(e.target.value)}
                >
                  <option value="">Choose a saved look</option>
                  {outfits.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="modal-actions">
                <button
                  className="button button-quiet"
                  onClick={() => setScheduleOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="button button-dark"
                  onClick={() => void scheduleSave()}
                >
                  <CalendarPlus size={16} /> Add to calendar
                </button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {searchOpen && (
          <Modal onClose={() => setSearchOpen(false)} title="Search your Fitsy">
            <div className="global-search">
              <Search size={18} />
              <input
                autoFocus
                placeholder="Search clothes, brands and saved looks…"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSection("My Wardrobe");
                }}
              />
            </div>
            <div className="search-results">
              <span className="eyebrow">WARDROBE MATCHES</span>
              {items
                .filter((i) =>
                  [i.name, i.brand, i.category].some((v) =>
                    v.toLowerCase().includes(query.toLowerCase()),
                  ),
                )
                .slice(0, 5)
                .map((i) => (
                  <button
                    key={i.id}
                    onClick={() => {
                      setSearchOpen(false);
                      setDetailItem(i);
                    }}
                  >
                    <img src={imageUrl(i.thumbnail ?? i.image)} alt="" />
                    <span>
                      <strong>{i.name}</strong>
                      <small>
                        {i.category} · {i.brand || "No brand"}
                      </small>
                    </span>
                    <ArrowUpRight size={15} />
                  </button>
                ))}
              {!items.length && (
                <p className="muted">
                  Your wardrobe is waiting for its first piece.
                </p>
              )}
            </div>
          </Modal>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div
            className={`toast ${toast.kind === "error" ? "toast-error" : ""}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <span>
              {toast.kind === "error" ? (
                <CircleHelp size={17} />
              ) : (
                <Check size={17} />
              )}
            </span>
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

async function exportOutfitImage(outfit: Outfit, items: ClothingItem[]) {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 1100;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#f7f5f0";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#252525";
  ctx.font = "600 26px Georgia";
  ctx.fillText("fitsy", 70, 75);
  ctx.fillStyle = "#817c74";
  ctx.font = "14px Arial";
  ctx.fillText("YOUR STYLE. YOUR WARDROBE. YOUR RULES.", 70, 105);
  ctx.fillStyle = "#252525";
  ctx.font = "48px Georgia";
  ctx.fillText(outfit.name || "Your look", 70, 190);
  ctx.fillStyle = "#817c74";
  ctx.font = "17px Arial";
  ctx.fillText(
    `${outfit.occasion}  ·  ${outfit.season}  ·  ${outfit.style}`,
    70,
    228,
  );
  const cols = 3,
    gap = 22,
    cardW = 390,
    cardH = 340,
    startY = 285;
  for (let i = 0; i < Math.min(items.length, 6); i++) {
    const item = items[i],
      col = i % cols,
      row = Math.floor(i / cols),
      x = 70 + col * (cardW + gap),
      y = startY + row * (cardH + gap);
    ctx.fillStyle = "#ede8df";
    ctx.fillRect(x, y, cardW, cardH);
    const bitmap = await createImageBitmap(item.image);
    const scale = Math.min(
      (cardW - 35) / bitmap.width,
      (cardH - 100) / bitmap.height,
    );
    const w = bitmap.width * scale,
      h = bitmap.height * scale;
    ctx.drawImage(
      bitmap,
      x + (cardW - w) / 2,
      y + 12 + (cardH - 85 - h) / 2,
      w,
      h,
    );
    bitmap.close();
    ctx.fillStyle = "#817c74";
    ctx.font = "12px Arial";
    ctx.fillText(item.subcategory.toUpperCase(), x + 18, y + cardH - 48);
    ctx.fillStyle = "#252525";
    ctx.font = "18px Georgia";
    ctx.fillText(item.name.slice(0, 34), x + 18, y + cardH - 22);
  }
  if (outfit.description) {
    ctx.fillStyle = "#817c74";
    ctx.font = "14px Arial";
    ctx.fillText(outfit.description.slice(0, 100), 70, 1045);
  }
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (blob)
    downloadBlob(
      blob,
      `${outfit.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "fitsy-look"}.png`,
    );
}
function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function compressImage(
  file: Blob,
  max = 1400,
  quality = 0.86,
): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve) =>
    canvas.toBlob((blob) => resolve(blob ?? file), "image/webp", quality),
  );
}

function Modal({
  children,
  onClose,
  title,
}: {
  children: ReactNode;
  onClose: () => void;
  title: string;
}) {
  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.section
        className="modal-panel"
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.2 }}
      >
        <div className="modal-head">
          <h2>{title}</h2>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </motion.section>
    </motion.div>
  );
}
function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function ClothingThumb({
  item,
  onClick,
  compact = false,
}: {
  item: ClothingItem;
  onClick?: () => void;
  compact?: boolean;
}) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    const blob = item.thumbnail ?? item.image;

    if (!(blob instanceof Blob) || blob.size === 0) {
      setSrc(null);
      return;
    }

    const objectUrl = URL.createObjectURL(blob);
    setSrc(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [item.thumbnail, item.image]);

  return (
    <button
      className={`clothing-thumb ${compact ? "thumb-compact" : ""}`}
      onClick={onClick}
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/plain", item.id)}
    >
      {src && (
        <img
          src={src}
          alt={item.name}
          onError={() => console.error("Failed to load image:", item.name)}
        />
      )}
    </button>
  );
}

function HomePage({
  settings,
  items,
  outfits,
  schedule,
  imageUrl,
  onAdd,
  onStudio,
  onNavigate,
  onOpenItem,
  onOpenOutfit,
}: {
  settings: UserSettings;
  items: ClothingItem[];
  outfits: Outfit[];
  schedule: ScheduledOutfit[];
  imageUrl: (b: Blob) => string;
  onAdd: () => void;
  onStudio: () => void;
  onNavigate: (s: Section) => void;
  onOpenItem: (i: ClothingItem) => void;
  onOpenOutfit: (o: Outfit) => void;
}) {
  const featured = outfits[0];
  const upcoming = schedule
    .filter((s) => s.date >= todayISO())
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const upcomingOutfit = outfits.find((o) => o.id === upcoming?.outfitId);
  return (
    <>
      <div className="home-greeting">
        <div>
          <span className="eyebrow">
            {new Date()
              .toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })
              .toUpperCase()}
          </span>
          <h1>Good day, {settings.displayName || "there"}.</h1>
          <p>Let's make getting dressed feel like the best part of your day.</p>
        </div>
        <button className="button button-dark" onClick={onStudio}>
          <Plus size={16} /> Create an outfit
        </button>
      </div>
      <section className="hero-editorial">
        <div className="hero-copy">
          <span className="eyebrow light">THE ART OF GETTING DRESSED</span>
          <h2>
            Your wardrobe.
            <br />
            <em>Reimagined.</em>
          </h2>
          <p>
            A little more intention. A lot more possibility. Bring your everyday
            pieces together in new ways.
          </p>
          <button
            className="button button-light"
            onClick={() => onNavigate("My Wardrobe")}
          >
            Explore your wardrobe <ArrowUpRight size={15} />
          </button>
          <span className="hero-index">
            01 <i /> 03
          </span>
        </div>
        <div className="hero-visual">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-fashion-shape">
            <div className="shape-jacket" />
            <div className="shape-shirt" />
            <div className="shape-trouser" />
          </div>
          <div className="hero-note">
            STYLE
            <br />
            IS PERSONAL.
          </div>
          <div className="hero-stamp">
            F<span>.</span>
          </div>
        </div>
      </section>
      <div className="stats-row">
        <div>
          <span>YOUR COLLECTION</span>
          <strong>{items.length.toString().padStart(2, "0")}</strong>
          <small>wardrobe pieces</small>
        </div>
        <div>
          <span>THE POSSIBILITIES</span>
          <strong>{outfits.length.toString().padStart(2, "0")}</strong>
          <small>saved looks</small>
        </div>
        <div>
          <span>COMING UP</span>
          <strong>{schedule.length.toString().padStart(2, "0")}</strong>
          <small>planned outfits</small>
        </div>
        <div className="stat-link" onClick={() => onNavigate("My Wardrobe")}>
          Make it yours <ArrowUpRight size={15} />
        </div>
      </div>
      <div className="home-columns">
        <section className="home-section">
          <div className="section-topline">
            <div>
              <span className="eyebrow">A FRESH PERSPECTIVE</span>
              <h2>Recently added</h2>
            </div>
            <button
              className="text-link"
              onClick={() => onNavigate("My Wardrobe")}
            >
              View wardrobe <ArrowUpRight size={14} />
            </button>
          </div>
          {items.length ? (
            <div className="recent-grid">
              {items.slice(0, 4).map((item) => (
                <div className="recent-card" key={item.id}>
                  <div className="recent-image">
                    <ClothingThumb
                      item={item}
                      imageUrl={imageUrl}
                      onClick={() => onOpenItem(item)}
                    />
                    <button
                      className="recent-open"
                      onClick={() => onOpenItem(item)}
                    >
                      <ArrowUpRight size={15} />
                    </button>
                  </div>
                  <strong>{item.name}</strong>
                  <span>
                    {item.category} · {item.subcategory}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-inline">
              <div className="empty-icon">
                <Shirt size={22} />
              </div>
              <div>
                <strong>Your story starts with one piece.</strong>
                <p>Add a photo of something you love wearing.</p>
              </div>
              <button className="button button-outline" onClick={onAdd}>
                <Plus size={15} /> Add first piece
              </button>
            </div>
          )}
        </section>
        <aside className="home-aside">
          <div className="aside-feature">
            <div className="section-topline">
              <div>
                <span className="eyebrow">YOUR NEXT LOOK</span>
                <h2>Outfit of the day</h2>
              </div>
              <Sparkles size={18} />
            </div>
            {featured ? (
              <button
                className="featured-outfit"
                onClick={() => onOpenOutfit(featured)}
              >
                <div className="featured-collage">
                  {featured.itemIds.slice(0, 3).map((id) => {
                    const it = items.find((i) => i.id === id);
                    return it ? (
                      <img
                        key={id}
                        src={imageUrl(it.thumbnail ?? it.image)}
                        alt=""
                      />
                    ) : null;
                  })}
                </div>
                <span>
                  <strong>{featured.name}</strong>
                  <small>
                    {featured.occasion} · {featured.style}
                  </small>
                </span>
                <ArrowUpRight size={16} />
              </button>
            ) : (
              <div className="mini-empty">
                <p>Make a look from the pieces you already own.</p>
                <button className="text-link" onClick={onStudio}>
                  Open outfit studio <ArrowUpRight size={14} />
                </button>
              </div>
            )}
          </div>
          <div className="next-plan">
            <span className="eyebrow">ON THE HORIZON</span>
            <div className="plan-line">
              <div className="plan-date">
                <strong>
                  {upcoming
                    ? new Date(`${upcoming.date}T12:00:00`).getDate()
                    : "—"}
                </strong>
                <small>
                  {upcoming
                    ? new Date(`${upcoming.date}T12:00:00`)
                        .toLocaleDateString(undefined, { month: "short" })
                        .toUpperCase()
                    : "PLAN"}
                </small>
              </div>
              <div>
                <strong>
                  {upcomingOutfit?.name ?? "A day worth planning for"}
                </strong>
                <p>
                  {upcoming
                    ? niceDate(upcoming.date)
                    : "Your calendar is clear."}
                </p>
              </div>
            </div>
            <button
              className="text-link"
              onClick={() => onNavigate("Outfit Calendar")}
            >
              Open calendar <ArrowUpRight size={14} />
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
function WardrobePage({
  items,
  allItems,
  total,
  query,
  setQuery,
  category,
  setCategory,
  occasion,
  setOccasion,
  color,
  setColor,
  season,
  setSeason,
  sort,
  setSort,
  view,
  setView,
  imageUrl,
  onAdd,
  onOpen,
  onFavorite,
}: any) {
  return (
    <>
      <SectionHeading
        eyebrow="THE PIECES THAT MAKE YOU"
        title="My wardrobe"
        description={`${total} pieces, endless ways to wear them.`}
        action={
          <button className="button button-dark" onClick={onAdd}>
            <Plus size={16} /> Add a piece
          </button>
        }
      />
      <div className="wardrobe-toolbar">
        <div className="wardrobe-search">
          <Search size={16} />
          <input
            placeholder="Search pieces or brands…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd>/</kbd>
        </div>
        <div className="toolbar-selects">
          <select value={color} onChange={(e) => setColor(e.target.value)}>
            <option value="All">All Colours</option>
            {colors.map((c: string) => (
              <option value={c} key={c}>
                {{
                  "#252525": "Black",
                  "#ffffff": "White",
                  "#f2eee5": "Ivory",
                  "#8d8b86": "Warm Gray",
                  "#a9c6d9": "Light Blue",
                  "#921714": "Burgundy",
                  "#283e57": "Navy Blue",
                  "#68765b": "Sage Green",
                  "#d1a36b": "Camel",
                  "#c58c91": "Dusty Rose",
                }[c] || c}
              </option>
            ))}
          </select>
          <select value={season} onChange={(e) => setSeason(e.target.value)}>
            <option value="All">All seasons</option>
            {seasons.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
          >
            <option value="All">All occasions</option>
            {occasions.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Recently added</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Alphabetical</option>
            <option value="favorites">Favourites first</option>
          </select>
          <div className="view-toggle">
            <button
              className={view === "grid" ? "active" : ""}
              onClick={() => setView("grid")}
              aria-label="Grid view"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              className={view === "list" ? "active" : ""}
              onClick={() => setView("list")}
              aria-label="List view"
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>
      <div className="category-tabs">
        {["All", ...CATEGORIES].map((c) => (
          <button
            key={c}
            className={category === c ? "active" : ""}
            onClick={() => setCategory(c)}
          >
            {c}
            <span>
              {c === "All"
                ? total
                : allItems.filter((i: ClothingItem) => i.category === c).length}
            </span>
          </button>
        ))}
      </div>
      {items.length ? (
        <div className={`wardrobe-grid ${view === "list" ? "list-view" : ""}`}>
          {items.map((item: ClothingItem, index: number) => (
            <motion.article
              className="wardrobe-card"
              key={item.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: Math.min(index * 0.025, 0.2) }}
            >
              <div className="wardrobe-photo">
                <ClothingThumb
                  item={item}
                  imageUrl={imageUrl}
                  onClick={() => onOpen(item)}
                />
                <button
                  className={`favorite-button ${item.favorite ? "is-favorite" : ""}`}
                  onClick={() => onFavorite(item)}
                  aria-label="Toggle favourite"
                >
                  <Heart
                    size={16}
                    fill={item.favorite ? "currentColor" : "none"}
                  />
                </button>
                <button className="card-open" onClick={() => onOpen(item)}>
                  <ArrowUpRight size={16} />
                </button>
              </div>
              <div className="wardrobe-card-copy">
                <div>
                  <strong>{item.name}</strong>
                  <span>
                    {item.subcategory} · {item.brand || item.category}
                  </span>
                </div>
                <i
                  style={{ background: item.primaryColor }}
                  title="Main colour"
                />
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">
            <Shirt size={26} />
          </div>
          <h2>{total ? "Nothing in this edit." : "A wardrobe of your own."}</h2>
          <p>
            {total
              ? "Try changing the filters or search terms."
              : "Start with the pieces you reach for most. Add a photo, give it a name, and let the styling begin."}
          </p>
          {!total && (
            <button className="button button-dark" onClick={onAdd}>
              <Plus size={16} /> Add your first piece
            </button>
          )}
        </div>
      )}
    </>
  );
}
const CATEGORIES = ["Tops", "Bottoms", "Shoes", "Accessories", "Other"];
function StudioPage({
  items,
  selected,
  setSelected,
  name,
  setName,
  description,
  setDescription,
  occasion,
  setOccasion,
  season,
  setSeason,
  style,
  setStyle,
  pickerSlot,
  setPickerSlot,
  selectedItems,
  imageUrl,
  onSave,
  onClear,
  onOpenItem,
  editing,
}: any) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [previewMode, setPreviewMode] = useState<
    "Composition" | "Flat lay" | "Summary"
  >("Composition");
  const pickerItems = items.filter(
    (i: ClothingItem) =>
      slotCategory[pickerSlot].includes(i.subcategory) &&
      (activeCategory === "All" || i.category === activeCategory),
  );
  const addToSlot = (id: string, slot = pickerSlot) =>
    setSelected((s: Partial<Record<OutfitSlot, string>>) => ({
      ...s,
      [slot]: id,
    }));
  const handleDrop = (e: DragEvent, slot: OutfitSlot) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (items.some((i: ClothingItem) => i.id === id)) addToSlot(id, slot);
  };
  return (
    <>
      <SectionHeading
        eyebrow="MAKE SOMETHING YOURS"
        title="Outfit studio"
        description="A canvas for the pieces you already love."
        action={
          <div className="studio-head-actions">
            <button className="button button-quiet" onClick={onClear}>
              <RotateCcw size={15} /> Clear
            </button>
            <button className="button button-dark" onClick={onSave}>
              <Save size={15} /> {editing ? "Update look" : "Save look"}
            </button>
          </div>
        }
      />
      <div className="studio-layout">
        <aside className="studio-picker">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">THE WARDROBE EDIT</span>
              <h3>Choose your pieces</h3>
            </div>
            <span className="count-pill">{items.length}</span>
          </div>
          <div className="slot-tabs">
            {slots.map((slot) => (
              <button
                key={slot}
                className={pickerSlot === slot ? "active" : ""}
                onClick={() => setPickerSlot(slot)}
              >
                {slot}
              </button>
            ))}
          </div>
          <div className="picker-categories">
            <button
              className={activeCategory === "All" ? "active" : ""}
              onClick={() => setActiveCategory("All")}
            >
              All
            </button>
            {CATEGORIES.filter((c) =>
              categoryOptions[c as Category].some((sub) =>
                slotCategory[pickerSlot].includes(sub),
              ),
            ).map((c) => (
              <button
                key={c}
                className={activeCategory === c ? "active" : ""}
                onClick={() => setActiveCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="picker-grid">
            {pickerItems.map((item: ClothingItem) => (
              <div
                className={`picker-item ${Object.values(selected).includes(item.id) ? "picked" : ""}`}
                key={item.id}
              >
                <div className="picker-image">
                  <ClothingThumb item={item} imageUrl={imageUrl} compact />
                  <button
                    onClick={() => addToSlot(item.id)}
                    aria-label={`Add ${item.name}`}
                  >
                    <Plus size={15} />
                  </button>
                </div>
                <span>{item.name}</span>
                <small>{item.subcategory}</small>
              </div>
            ))}
          </div>
          {!items.length && (
            <div className="picker-empty">
              <Shirt size={23} />
              <p>Your wardrobe is empty.</p>
              <small>Add a few pieces to start styling.</small>
            </div>
          )}
          {items.length > 0 && !pickerItems.length && (
            <div className="picker-empty">
              <Shirt size={23} />
              <p>No {pickerSlot.toLowerCase()} pieces yet.</p>
              <small>Choose another slot or add matching clothing.</small>
            </div>
          )}
        </aside>
        <section className="studio-canvas-wrap">
          <div className="canvas-topline">
            <span className="eyebrow">YOUR COMPOSITION</span>
            <div className="studio-view-tabs">
              {(["Composition", "Flat lay", "Summary"] as const).map((mode) => (
                <button
                  key={mode}
                  className={previewMode === mode ? "active" : ""}
                  onClick={() => setPreviewMode(mode)}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
          <div className="outfit-canvas">
            <div className="canvas-watermark">F.</div>
            <div className="canvas-title">
              THE LOOK{" "}
              <span>NO. {String(selectedItems.length).padStart(2, "0")}</span>
            </div>
            {previewMode === "Summary" ? (
              <div className="composition-summary">
                {selectedItems.length ? (
                  selectedItems.map(({ slot, item }: any) => (
                    <div key={slot}>
                      <img
                        src={imageUrl(item.thumbnail ?? item.image)}
                        alt={item.name}
                      />
                      <span>{slot}</span>
                      <strong>{item.name}</strong>
                    </div>
                  ))
                ) : (
                  <p>Add pieces to see your outfit summary.</p>
                )}
              </div>
            ) : (
              <div
                className={`composition-grid ${previewMode === "Flat lay" ? "flatlay" : ""}`}
              >
                {slots.map((slot, index) => {
                  const item = items.find(
                    (i: ClothingItem) => i.id === selected[slot],
                  );
                  return (
                    <div
                      key={slot}
                      className={`composition-slot slot-${slot.toLowerCase()} ${item ? "has-item" : ""}`}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDrop(e, slot)}
                      onClick={() => setPickerSlot(slot)}
                    >
                      <span className="slot-label">{slot}</span>
                      {item ? (
                        <>
                          <ClothingThumb
                            item={item}
                            imageUrl={imageUrl}
                            onClick={() => onOpenItem(item)}
                          />
                          <button
                            className="slot-remove"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelected((s: any) => {
                                const n = { ...s };
                                delete n[slot];
                                return n;
                              });
                            }}
                            aria-label={`Remove ${slot}`}
                          >
                            <X size={13} />
                          </button>
                        </>
                      ) : (
                        <div className="slot-placeholder">
                          <Plus size={17} />
                          <small>Drop {slot.toLowerCase()} here</small>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            <div className="canvas-footer">
              <span>FITSY PERSONAL STYLING</span>
              <span>YOUR STYLE. YOUR RULES.</span>
            </div>
          </div>
          <div className="canvas-tip">
            <Sparkles size={15} /> Drag a piece onto a slot, or select a slot
            and tap a piece from your wardrobe.
          </div>
        </section>
        <aside className="studio-details">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">THE FINISHING TOUCH</span>
              <h3>Look details</h3>
            </div>
          </div>
          <label className="field">
            Outfit name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name this look"
            />
          </label>
          <label className="field">
            A note about this look
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="The feeling, the occasion, the little details…"
            />
          </label>
          <label className="field">
            Occasion
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
            >
              {["Everyday", ...occasions].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Season
            <select value={season} onChange={(e) => setSeason(e.target.value)}>
              {["Any", ...seasons].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Style direction
            <select value={style} onChange={(e) => setStyle(e.target.value)}>
              {styles.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <div className="studio-summary">
            <span>PIECES IN THIS LOOK</span>
            {selectedItems.length ? (
              selectedItems.map(({ slot, item }: any) => (
                <div key={slot}>
                  <span>{slot}</span>
                  <strong>{item.name}</strong>
                </div>
              ))
            ) : (
              <p>Your selected pieces will appear here.</p>
            )}
          </div>
          <button className="button button-dark button-block" onClick={onSave}>
            <Save size={15} /> Save this look
          </button>
        </aside>
      </div>
    </>
  );
}
function SavedPage({
  outfits,
  getItems,
  imageUrl,
  onOpen,
  onCreate,
  onFavorite,
  onDuplicate,
}: any) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");
  const filtered = outfits.filter(
    (o: Outfit) =>
      (filter === "All" ||
        (filter === "Favourites" && o.favorite) ||
        o.occasion === filter) &&
      o.name.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <SectionHeading
        eyebrow="THE LOOKS YOU LOVE"
        title="Saved outfits"
        description="Your personal edit, ready whenever you are."
        action={
          <button className="button button-dark" onClick={onCreate}>
            <Plus size={16} /> Create a look
          </button>
        }
      />
      <div className="saved-toolbar">
        <div className="wardrobe-search">
          <Search size={16} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search your looks…"
          />
        </div>
        <div className="chip-select">
          {["All", "Favourites", ...occasions].map((f) => (
            <button
              key={f}
              className={filter === f ? "selected" : ""}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      {filtered.length ? (
        <div className="saved-grid">
          {filtered.map((o: Outfit) => {
            const list = getItems(o);
            return (
              <article className="saved-card" key={o.id}>
                <button className="saved-preview" onClick={() => onOpen(o)}>
                  <div className="saved-collage">
                    {list.slice(0, 4).map((i: ClothingItem) => (
                      <img
                        key={i.id}
                        src={imageUrl(i.thumbnail ?? i.image)}
                        alt=""
                      />
                    ))}
                    {!list.length && (
                      <div className="orphan-note">
                        Pieces no longer in wardrobe
                      </div>
                    )}
                  </div>
                  <span className="preview-arrow">
                    <ArrowUpRight size={16} />
                  </span>
                </button>
                <div className="saved-card-copy">
                  <div>
                    <span className="eyebrow">
                      {o.occasion} · {o.style}
                    </span>
                    <h3>{o.name}</h3>
                    <small>
                      {list.length} pieces · Updated {niceDate(o.updatedAt)}
                    </small>
                  </div>
                  <button
                    className={`favorite-button ${o.favorite ? "is-favorite" : ""}`}
                    onClick={() => onFavorite(o)}
                    aria-label="Toggle favourite"
                  >
                    <Heart
                      size={17}
                      fill={o.favorite ? "currentColor" : "none"}
                    />
                  </button>
                </div>
                <div className="saved-card-actions">
                  <button onClick={() => onDuplicate(o)}>
                    <Copy size={14} /> Duplicate
                  </button>
                  <button onClick={() => onOpen(o)}>
                    View look <ArrowUpRight size={14} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">
            <Heart size={25} />
          </div>
          <h2>
            {outfits.length
              ? "No looks found."
              : "Your signature looks start here."}
          </h2>
          <p>
            {outfits.length
              ? "Try a different search or filter."
              : "Bring your favourite pieces together and save combinations you want to wear again."}
          </p>
          {!outfits.length && (
            <button className="button button-dark" onClick={onCreate}>
              <Plus size={16} /> Create your first look
            </button>
          )}
        </div>
      )}
    </>
  );
}
function OutfitDetail({
  outfit,
  items,
  imageUrl,
  onExport,
  onEdit,
  onDelete,
  onSchedule,
}: {
  outfit: Outfit;
  items: ClothingItem[];
  imageUrl: (b: Blob) => string;
  onExport: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onSchedule: () => void;
}) {
  return (
    <div className="outfit-detail">
      <div className="outfit-detail-board">
        {items.map((i) => (
          <div key={i.id}>
            <img src={imageUrl(i.image)} alt={i.name} />
            <span>{i.name}</span>
          </div>
        ))}
      </div>
      <div className="outfit-detail-copy">
        <span className="eyebrow">
          {outfit.occasion} · {outfit.season}
        </span>
        <h2>{outfit.name}</h2>
        <p>
          {outfit.description || "A considered combination from your wardrobe."}
        </p>
        <div className="detail-meta">
          <span>Style</span>
          <strong>{outfit.style}</strong>
          <span>Pieces</span>
          <strong>{items.length}</strong>
          <span>Created</span>
          <strong>{niceDate(outfit.createdAt)}</strong>
        </div>
        <div className="modal-actions">
          <button className="button button-quiet" onClick={onDelete}>
            <Trash2 size={15} /> Delete
          </button>
          <button className="button button-outline" onClick={onExport}>
            <Download size={15} /> Export
          </button>
          <button className="button button-outline" onClick={onSchedule}>
            <CalendarPlus size={15} /> Plan it
          </button>
          <button className="button button-dark" onClick={onEdit}>
            <Pencil size={15} /> Edit look
          </button>
        </div>
      </div>
    </div>
  );
}
function CalendarPage({
  month,
  setMonth,
  selectedDate,
  setSelectedDate,
  schedule,
  outfits,
  getItems,
  imageUrl,
  onAdd,
  onOpen,
  onRemove,
}: any) {
  const year = month.getFullYear(),
    m = month.getMonth();
  const first = new Date(year, m, 1);
  const start = new Date(year, m, 1 - ((first.getDay() + 6) % 7));
  const days = Array.from(
    { length: 42 },
    (_, i) =>
      new Date(start.getFullYear(), start.getMonth(), start.getDate() + i),
  );
  const selected = schedule.filter(
    (s: ScheduledOutfit) => s.date === selectedDate,
  );
  return (
    <>
      <SectionHeading
        eyebrow="A LITTLE PLAN GOES A LONG WAY"
        title="Outfit calendar"
        description="Give tomorrow's outfit a little thought today."
        action={
          <button className="button button-dark" onClick={onAdd}>
            <Plus size={16} /> Plan an outfit
          </button>
        }
      />
      <div className="calendar-layout">
        <section className="calendar-panel">
          <div className="calendar-heading">
            <button
              className="icon-button"
              onClick={() => setMonth(new Date(year, m - 1, 1))}
            >
              <ChevronLeft size={19} />
            </button>
            <h2>
              {month.toLocaleDateString(undefined, {
                month: "long",
                year: "numeric",
              })}
            </h2>
            <button
              className="icon-button"
              onClick={() => setMonth(new Date(year, m + 1, 1))}
            >
              <ChevronRight size={19} />
            </button>
            <button
              className="text-link"
              onClick={() => {
                setMonth(
                  new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                );
                setSelectedDate(todayISO());
              }}
            >
              Today
            </button>
          </div>
          <div className="calendar-grid calendar-weekdays">
            {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="calendar-grid">
            {days.map((day) => {
              const iso = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
              const entries = schedule.filter(
                (s: ScheduledOutfit) => s.date === iso,
              );
              return (
                <button
                  key={iso}
                  className={`calendar-day ${day.getMonth() !== m ? "outside" : ""} ${iso === selectedDate ? "selected" : ""} ${iso === todayISO() ? "today" : ""}`}
                  onClick={() => setSelectedDate(iso)}
                >
                  <span>{day.getDate()}</span>
                  {entries.slice(0, 2).map((entry: ScheduledOutfit) => {
                    const outfit = outfits.find(
                      (o: Outfit) => o.id === entry.outfitId,
                    );
                    return (
                      <small key={entry.id}>
                        {outfit?.name ?? "Saved look"}
                      </small>
                    );
                  })}
                  {entries.length > 2 && <i>+{entries.length - 2} more</i>}
                </button>
              );
            })}
          </div>
          <div className="calendar-legend">
            <span>
              <i className="legend-today" /> Today
            </span>
            <span>
              <i className="legend-planned" /> Planned look
            </span>
          </div>
        </section>
        <aside className="day-agenda">
          <span className="eyebrow">YOUR DAY, CONSIDERED</span>
          <h2>
            {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
              undefined,
              { weekday: "long", month: "long", day: "numeric" },
            )}
          </h2>
          {selected.length ? (
            selected.map((entry: ScheduledOutfit) => {
              const outfit = outfits.find(
                (o: Outfit) => o.id === entry.outfitId,
              );
              return (
                <div className="agenda-card" key={entry.id}>
                  <div className="agenda-thumbs">
                    {outfit &&
                      getItems(outfit)
                        .slice(0, 2)
                        .map((i: ClothingItem) => (
                          <img
                            key={i.id}
                            src={imageUrl(i.thumbnail ?? i.image)}
                            alt=""
                          />
                        ))}
                  </div>
                  <div>
                    <strong>{outfit?.name ?? "Unavailable look"}</strong>
                    <small>{outfit?.occasion ?? "Planned outfit"}</small>
                  </div>
                  <button
                    className="icon-button"
                    onClick={() => onRemove(entry)}
                    aria-label="Remove planned outfit"
                  >
                    <Trash2 size={15} />
                  </button>
                  {outfit && (
                    <button
                      className="agenda-open"
                      onClick={() => onOpen(outfit)}
                    >
                      View look <ArrowUpRight size={13} />
                    </button>
                  )}
                </div>
              );
            })
          ) : (
            <div className="agenda-empty">
              <CalendarDays size={24} />
              <p>Nothing planned just yet.</p>
              <small>
                Pick a saved look and make this day feel effortless.
              </small>
            </div>
          )}
          <button
            className="button button-outline button-block"
            onClick={onAdd}
          >
            <Plus size={15} /> Add a look to this day
          </button>
        </aside>
      </div>
    </>
  );
}
function InspirationPage({
  selected,
  setSelected,
  onApply,
}: {
  selected: string;
  setSelected: (s: string) => void;
  onApply: (s: string) => void;
}) {
  const ideas = [
    {
      name: "Minimal",
      title: "Less, but considered.",
      desc: "Clean lines, quiet tones and pieces that earn their place.",
      palette: ["#e9e2d7", "#252525", "#a9c6d9"],
      formula: "White tee + tailored trouser + clean sneaker",
      note: "Build around one simple silhouette.",
    },
    {
      name: "Streetwear",
      title: "Off-duty, on point.",
      desc: "Relaxed proportions, expressive layers and confident contrast.",
      palette: ["#222222", "#b6a28d", "#68765b"],
      formula: "Oversized layer + relaxed denim + statement shoe",
      note: "Let proportion do the talking.",
    },
    {
      name: "Smart Casual",
      title: "Easy with intention.",
      desc: "A polished balance between structure and comfort.",
      palette: ["#283e57", "#eee8dc", "#8d8b86"],
      formula: "Oxford shirt + chinos + leather footwear",
      note: "One structured piece makes the look.",
    },
    {
      name: "Old Money",
      title: "Quietly timeless.",
      desc: "Heritage textures, thoughtful tailoring and understated colour.",
      palette: ["#d7c6aa", "#52604b", "#f2eee5"],
      formula: "Knitwear + tailored trousers + classic loafer",
      note: "Texture is your strongest accessory.",
    },
    {
      name: "Monochrome",
      title: "One tone, many moods.",
      desc: "Explore depth by mixing shades and textures of a single colour.",
      palette: ["#242424", "#66625d", "#aaa49b"],
      formula: "Tonal top + darker bottom + matching footwear",
      note: "Mix finishes to keep it dimensional.",
    },
    {
      name: "Scandinavian",
      title: "Function meets form.",
      desc: "Practical layers, soft neutrals and a beautifully edited palette.",
      palette: ["#e6dfd2", "#7e8378", "#343b39"],
      formula: "Relaxed shirt + straight-leg trouser + minimal sneaker",
      note: "Comfort can still look intentional.",
    },
    {
      name: "Vintage",
      title: "A story in every layer.",
      desc: "Character pieces, warm colour and a little nostalgia.",
      palette: ["#9b6c48", "#d4bd92", "#4b5143"],
      formula: "Vintage-inspired shirt + denim + worn-in boots",
      note: "Choose one hero piece and keep the rest simple.",
    },
    {
      name: "Sporty",
      title: "Ready for anywhere.",
      desc: "Athletic references, breathable fabrics and everyday ease.",
      palette: ["#252525", "#aab4a8", "#e6e2d9"],
      formula: "Performance layer + jogger + everyday trainer",
      note: "Keep the palette cohesive.",
    },
    {
      name: "Casual Chic",
      title: "Relaxed, refined.",
      desc: "Everyday staples styled with a little extra polish.",
      palette: ["#d8c8b3", "#343434", "#a2a19b"],
      formula: "Soft knit + straight denim + structured bag",
      note: "A polished accessory elevates the familiar.",
    },
  ];
  const current = ideas.find((i) => i.name === selected) ?? ideas[0];
  return (
    <>
      <SectionHeading
        eyebrow="A MOODBOARD FOR YOUR EVERYDAY"
        title="Style inspiration"
        description="Ideas to borrow, adapt and make entirely your own."
      />
      <div className="inspiration-feature">
        <div className="inspiration-feature-copy">
          <span className="eyebrow light">THE FITSY STYLE INDEX</span>
          <h2>
            Find your
            <br />
            <em>point of view.</em>
          </h2>
          <p>
            Style isn't about having more. It's about seeing what you already
            have in a new light.
          </p>
          <span className="inspiration-count">09 / STYLE STORIES</span>
        </div>
        <div className="inspiration-art">
          <div className="art-circle art-circle-one" />
          <div className="art-circle art-circle-two" />
          <div className="art-figure">
            <div className="art-head" />
            <div className="art-body" />
            <div className="art-leg left" />
            <div className="art-leg right" />
          </div>
          <span>
            YOUR
            <br />
            OWN
            <br />
            EDIT.
          </span>
        </div>
      </div>
      <div className="inspiration-filter">
        <div>
          <span className="eyebrow">EXPLORE AESTHETICS</span>
          <h2>Choose a feeling.</h2>
        </div>
        <div className="chip-select">
          {["All", ...ideas.map((i) => i.name)].map((s) => (
            <button
              key={s}
              className={selected === s ? "selected" : ""}
              onClick={() => setSelected(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="inspiration-grid">
        {ideas
          .filter((i) => selected === "All" || selected === i.name)
          .map((idea, idx) => (
            <article className="inspiration-card" key={idea.name}>
              <button
                className="inspiration-visual"
                onClick={() => setSelected(idea.name)}
              >
                <div
                  className="inspo-shape shape-a"
                  style={{ background: idea.palette[0] }}
                />
                <div
                  className="inspo-shape shape-b"
                  style={{ background: idea.palette[1] }}
                />
                <div
                  className="inspo-shape shape-c"
                  style={{ background: idea.palette[2] }}
                />
                <span>0{idx + 1}</span>
              </button>
              <div className="inspiration-card-copy">
                <span className="eyebrow">
                  STYLE NOTE / {idea.name.toUpperCase()}
                </span>
                <h3>{idea.title}</h3>
                <p>{idea.desc}</p>
                <div className="palette-row">
                  {idea.palette.map((c) => (
                    <i key={c} style={{ background: c }} />
                  ))}
                </div>
                <div className="inspo-formula">
                  <strong>THE FORMULA</strong>
                  <span>{idea.formula}</span>
                </div>
                <button
                  className="text-link"
                  onClick={() => onApply(idea.name)}
                >
                  Try this direction <ArrowUpRight size={14} />
                </button>
              </div>
            </article>
          ))}
      </div>
      {selected !== "All" && (
        <div className="inspiration-tip">
          <Sparkles size={16} />
          <strong>Styling note:</strong> {current.note}
        </div>
      )}
    </>
  );
}
function SettingsPage({
  settings,
  onSave,
  onBackup,
  onRestore,
  onLoadDemo,
}: {
  settings: UserSettings;
  onSave: (s: UserSettings) => void;
  onBackup: () => void;
  onRestore: () => void;
  onLoadDemo: () => void;
}) {
  const [draft, setDraft] = useState(settings);
  useEffect(() => setDraft(settings), [settings]);
  return (
    <>
      <SectionHeading
        eyebrow="MAKE FITSY YOURS"
        title="Settings"
        description="A few details to make this space feel like yours."
      />
      <div className="settings-layout">
        <section className="settings-card">
          <div className="settings-card-head">
            <div className="settings-icon">
              <Settings2 size={19} />
            </div>
            <div>
              <h2>Your profile</h2>
              <p>Personalise your wardrobe experience.</p>
            </div>
          </div>
          <label className="field">
            Display name
            <input
              value={draft.displayName}
              onChange={(e) =>
                setDraft({ ...draft, displayName: e.target.value })
              }
              placeholder="What should we call you?"
            />
          </label>
          <label className="field">
            Preferred style
            <select
              value={draft.preferredStyle}
              onChange={(e) =>
                setDraft({ ...draft, preferredStyle: e.target.value })
              }
            >
              {styles.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <div className="field">
            <span className="field-label">Colours you gravitate towards</span>
            <div className="color-picker">
              {colors.map((c) => (
                <button
                  type="button"
                  key={c}
                  className={`color-swatch ${draft.preferredColors.includes(c) ? "chosen" : ""}`}
                  style={{ background: c }}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      preferredColors: draft.preferredColors.includes(c)
                        ? draft.preferredColors.filter((x) => x !== c)
                        : [...draft.preferredColors, c],
                    })
                  }
                  aria-label={`Toggle ${c}`}
                />
              ))}
            </div>
          </div>
          <button className="button button-dark" onClick={() => onSave(draft)}>
            <Check size={15} /> Save preferences
          </button>
        </section>
        <section className="settings-card">
          <div className="settings-card-head">
            <div className="settings-icon">
              <CloudDownload size={19} />
            </div>
            <div>
              <h2>Your data, your device.</h2>
              <p>Back up your wardrobe or bring it with you.</p>
            </div>
          </div>
          <div className="privacy-explainer">
            <div className="privacy-checkmark">
              <Check size={16} />
            </div>
            <div>
              <strong>Stored privately in this browser</strong>
              <p>
                Photos, clothing details, saved outfits and calendar plans are
                stored in IndexedDB on this device. Fitsy does not upload your
                wardrobe to a server.
              </p>
            </div>
          </div>
          <div className="backup-action">
            <div>
              <strong>Export a complete backup</strong>
              <p>
                Includes your data and original wardrobe images in a ZIP file.
              </p>
            </div>
            <button className="button button-outline" onClick={onBackup}>
              <Download size={15} /> Export ZIP
            </button>
          </div>
          <div className="backup-action">
            <div>
              <strong>Explore with sample data</strong>
              <p>
                Load 24 illustrated wardrobe pieces, 8 saved outfits and 6
                upcoming calendar plans. Existing personal records are kept.
              </p>
            </div>
            <button className="button button-outline" onClick={onLoadDemo}>
              <Sparkles size={15} /> Load demo data
            </button>
          </div>
          <div className="backup-action">
            <div>
              <strong>Restore from backup</strong>
              <p>
                Import a previous Fitsy ZIP. Existing matching records will be
                updated.
              </p>
            </div>
            <button className="button button-outline" onClick={onRestore}>
              <Upload size={15} /> Import ZIP
            </button>
          </div>
          <p className="settings-footnote">
            Tip: Browser storage can be cleared by your device or browser
            settings. Keep a backup somewhere safe.
          </p>
        </section>
      </div>
    </>
  );
}
function GeneratorPage({
  items,
  recommendations,
  occasion,
  setOccasion,
  season,
  setSeason,
  style,
  setStyle,
  excluded,
  setExcluded,
  onGenerate,
  onSave,
  onOpen,
  imageUrl,
}: any) {
  return (
    <>
      <SectionHeading
        eyebrow="A LITTLE HELP FROM YOUR WARDROBE"
        title="Outfit generator"
        description="Fresh combinations, made from pieces you already own."
        action={
          <button className="button button-dark" onClick={onGenerate}>
            <WandSparkles size={16} /> Generate looks
          </button>
        }
      />
      <div className="generator-layout">
        <section className="generator-controls">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">SET THE SCENE</span>
              <h3>Your styling brief</h3>
            </div>
            <Sparkles size={18} />
          </div>
          <label className="field">
            What's the occasion?
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
            >
              {occasions.map((o: string) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Which season?
            <select value={season} onChange={(e) => setSeason(e.target.value)}>
              {seasons.map((s: string) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Style direction
            <select value={style} onChange={(e) => setStyle(e.target.value)}>
              {styles.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <div className="field">
            <span className="field-label">Leave out pieces</span>
            <div className="exclude-list">
              {items.slice(0, 7).map((i: ClothingItem) => (
                <label key={i.id}>
                  <input
                    type="checkbox"
                    checked={excluded.includes(i.id)}
                    onChange={(e) =>
                      setExcluded((old: string[]) =>
                        e.target.checked
                          ? [...old, i.id]
                          : old.filter((x) => x !== i.id),
                      )
                    }
                  />
                  {i.name}
                </label>
              ))}
              {!items.length && (
                <small>
                  Add wardrobe pieces to personalise your recommendations.
                </small>
              )}
            </div>
          </div>
          <button
            className="button button-dark button-block"
            onClick={onGenerate}
          >
            <WandSparkles size={16} /> Find my next look
          </button>
          <p className="generator-note">
            Fitsy uses local styling rules and your own wardrobe data. No AI
            service or photo upload is involved.
          </p>
        </section>
        <section className="generator-results">
          <div className="section-topline">
            <div>
              <span className="eyebrow">MADE FROM YOUR COLLECTION</span>
              <h2>
                {recommendations.length
                  ? "A few ideas for you."
                  : "Your next favourite combination."}
              </h2>
            </div>
            {recommendations.length > 0 && (
              <span className="count-pill">{recommendations.length} IDEAS</span>
            )}
          </div>
          {recommendations.length ? (
            <div className="recommendation-grid">
              {recommendations.map(
                (r: { itemIds: string[]; reason: string }, index: number) => {
                  const list = r.itemIds
                    .map((id) => items.find((i: ClothingItem) => i.id === id))
                    .filter(Boolean) as ClothingItem[];
                  return (
                    <article
                      className="recommendation-card"
                      key={`${r.itemIds.join("-")}-${index}`}
                    >
                      <div className="recommendation-board">
                        {list.map((i) => (
                          <div key={i.id}>
                            <img
                              src={imageUrl(i.thumbnail ?? i.image)}
                              alt={i.name}
                            />
                            <small>{i.subcategory}</small>
                          </div>
                        ))}
                      </div>
                      <div className="recommendation-copy">
                        <span className="eyebrow">
                          LOOK 0{index + 1} · {style.toUpperCase()}
                        </span>
                        <p>{r.reason}</p>
                        <div className="recommendation-actions">
                          <button
                            className="button button-quiet"
                            onClick={() => onOpen(r)}
                          >
                            Edit look
                          </button>
                          <button
                            className="button button-dark"
                            onClick={() => onSave(r)}
                          >
                            <Heart size={14} /> Save look
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                },
              )}
            </div>
          ) : (
            <div className="generator-empty">
              <div className="generator-empty-art">
                <Sparkles size={35} />
              </div>
              <h3>Let's see what you've got.</h3>
              <p>
                Choose an occasion, season and style. Fitsy will look through
                your wardrobe and suggest combinations that work together.
              </p>
              <button className="button button-dark" onClick={onGenerate}>
                <WandSparkles size={15} /> Generate outfit ideas
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
