import { DEFAULT_GIFT_DATA } from '../data/defaultGift';
import { GiftData } from '../types';

const STORAGE_KEY = 'fajr_december_mimi_v6';

function encodeBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(base64Url: string): string {
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (base64.length % 4)) % 4;
  const padded = base64 + '='.repeat(padLength);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function loadInitialGiftData(): GiftData {
  try {
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#gift=')) {
      const encoded = window.location.hash.slice(6);
      if (encoded) {
        const parsed = JSON.parse(decodeBase64Url(encoded)) as Partial<GiftData>;
        if (parsed && parsed.profile) {
          return {
            profile: { ...DEFAULT_GIFT_DATA.profile, ...parsed.profile },
            introPhotos: Array.isArray(parsed.introPhotos)
              ? parsed.introPhotos
              : DEFAULT_GIFT_DATA.introPhotos,
            memories: Array.isArray(parsed.memories) ? parsed.memories : DEFAULT_GIFT_DATA.memories,
            jarNotes: Array.isArray(parsed.jarNotes) ? parsed.jarNotes : DEFAULT_GIFT_DATA.jarNotes,
            letters: Array.isArray(parsed.letters) ? parsed.letters : DEFAULT_GIFT_DATA.letters,
            wishes: Array.isArray(parsed.wishes) ? parsed.wishes : DEFAULT_GIFT_DATA.wishes,
          };
        }
      }
    }
  } catch {
    // Ignore malformed hash
  }

  try {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<GiftData>;
        if (parsed && parsed.profile) {
          return {
            profile: {
              ...DEFAULT_GIFT_DATA.profile,
              ...parsed.profile,
              senderAvatarUrl:
                parsed.profile.senderAvatarUrl || DEFAULT_GIFT_DATA.profile.senderAvatarUrl,
            },
            introPhotos: Array.isArray(parsed.introPhotos)
              ? parsed.introPhotos
              : DEFAULT_GIFT_DATA.introPhotos,
            memories: Array.isArray(parsed.memories) ? parsed.memories : DEFAULT_GIFT_DATA.memories,
            jarNotes: Array.isArray(parsed.jarNotes) ? parsed.jarNotes : DEFAULT_GIFT_DATA.jarNotes,
            letters: Array.isArray(parsed.letters) ? parsed.letters : DEFAULT_GIFT_DATA.letters,
            wishes: Array.isArray(parsed.wishes) ? parsed.wishes : DEFAULT_GIFT_DATA.wishes,
          };
        }
      }
    }
  } catch {
    // Fallback to defaults
  }

  return DEFAULT_GIFT_DATA;
}

export function saveGiftData(data: GiftData): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function resetGiftData(): GiftData {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
      if (window.location.hash.startsWith('#gift=')) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }
  } catch {
    // Ignore
  }
  return DEFAULT_GIFT_DATA;
}

export function createShareableGiftUrl(data: GiftData): string {
  const compactData: GiftData = {
    ...data,
    profile: data.profile.senderAvatarUrl?.startsWith('data:')
      ? { ...data.profile, senderAvatarUrl: undefined }
      : data.profile,
    introPhotos: data.introPhotos.map((item, idx) =>
      item.imageUrl.startsWith('data:')
        ? {
            ...item,
            imageUrl:
              DEFAULT_GIFT_DATA.introPhotos[idx]?.imageUrl ??
              DEFAULT_GIFT_DATA.introPhotos[0].imageUrl,
          }
        : item
    ),
    memories: data.memories.map((mem) =>
      mem.imageUrl && mem.imageUrl.startsWith('data:') ? { ...mem, imageUrl: undefined } : mem
    ),
  };
  const encoded = encodeBase64Url(JSON.stringify(compactData));
  return `${window.location.origin}${window.location.pathname}#gift=${encoded}`;
}
