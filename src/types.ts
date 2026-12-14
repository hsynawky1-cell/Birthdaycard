export type MemoryCategory =
  | 'الكل'
  | 'لحظات دافئة'
  | 'ضحكاتنا'
  | 'قهوة وحلوى'
  | 'أيام مميزة';

export interface MemoryItem {
  id: string;
  title: string;
  dateLabel: string;
  category: Exclude<MemoryCategory, 'الكل'>;
  story: string;
  imageUrl?: string;
  isFavorite?: boolean;
  isCustom?: boolean;
}

export interface JarNote {
  id: string;
  text: string;
  tag: string;
  isFavorite?: boolean;
}

export interface LetterItem {
  id: string;
  promptTitle: string;
  writtenDate: string;
  body: string;
  signature: string;
}

export interface WishItem {
  id: string;
  title: string;
  done: boolean;
}

export interface GiftProfile {
  recipientName: string;
  senderName: string;
  senderAvatarUrl?: string;
  appTitle: string;
  heroKicker: string;
  dedicationMessage: string;
  friendshipStartDate: string; // YYYY-MM-DD
  birthDate: string; // YYYY-MM-DD
  nextOccasionTitle: string;
  nextOccasionDate: string; // YYYY-MM-DD
}

export interface IntroPhotoStep {
  number: '3' | '2' | '1';
  caption: string;
  imageUrl: string;
}

export interface GiftData {
  profile: GiftProfile;
  introPhotos: IntroPhotoStep[];
  memories: MemoryItem[];
  jarNotes: JarNote[];
  letters: LetterItem[];
  wishes: WishItem[];
}

export type AppSectionId =
  | 'album'
  | 'overview'
  | 'quran'
  | 'duas'
  | 'study'
  | 'alarm'
  | 'companion';
