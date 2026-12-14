import { useEffect, useMemo, useState } from 'react';
import { Heart, Plus, Trash2, Upload, X } from 'lucide-react';
import { MemoryCategory, MemoryItem } from '../types';
import { ResilientImage } from './ResilientImage';

interface MemoryGalleryProps {
  memories: MemoryItem[];
  recipientName: string;
  onToggleFavorite: (id: string) => void;
  onDeleteMemory: (id: string) => void;
  onUpdateMemoryPhoto?: (id: string, imageUrl: string) => void;
  onOpenAddMemory: () => void;
}

const CATEGORIES: MemoryCategory[] = [
  'الكل',
  'قهوة وحلوى',
  'لحظات دافئة',
  'ضحكاتنا',
  'أيام مميزة',
];

export function MemoryGallery({
  memories,
  recipientName,
  onToggleFavorite,
  onDeleteMemory,
  onUpdateMemoryPhoto,
  onOpenAddMemory,
}: MemoryGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<MemoryCategory>('الكل');
  const [activeMemoryId, setActiveMemoryId] = useState<string | null>(null);

  const filteredMemories = useMemo(() => {
    if (selectedCategory === 'الكل') return memories;
    return memories.filter((item) => item.category === selectedCategory);
  }, [memories, selectedCategory]);

  const activeMemory = useMemo(
    () => memories.find((m) => m.id === activeMemoryId) ?? null,
    [memories, activeMemoryId]
  );

  useEffect(() => {
    if (!activeMemoryId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMemoryId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeMemoryId]);

  const handleQuickPhotoReplace = (memoryId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUpdateMemoryPhoto) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateMemoryPhoto(memoryId, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section id="memories" className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
      {/* Header + Category Filter */}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium text-[#EDA9BE]">القسم الأول · ألبوم الذكريات</p>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-[#FAF3F5] text-balance sm:text-3xl lg:text-4xl">
            لحظات وأماكن جميلة لـ {recipientName}
          </h1>
          <p className="mt-1.5 text-xs text-[#CBBAC2] sm:text-sm">
            صور مصغّرة لطيفة مع وصف لكل لحظة وما تفعله شطورتي في كل صورة
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#4E3B47] bg-[#362831] p-1.5">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer sm:px-3.5 ${
                  isActive
                    ? 'bg-[#EDD194] text-[#2B2027] font-bold'
                    : 'text-[#CBBAC2] hover:bg-[#46343F] hover:text-[#FAF3F5]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {filteredMemories.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-[#4E3B47] bg-[#362831] px-6 py-16 text-center">
          <p className="font-display text-2xl font-bold text-[#FAF3F5]">
            ماكو صور بهذا التصنيف لحد الآن
          </p>
          <p className="mt-2 text-sm text-[#CBBAC2]">
            أضيفي صورة أو ذكرى لطيفة لتظهر في ألبومنا.
          </p>
          <button
            type="button"
            onClick={onOpenAddMemory}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#EDD194] px-5 py-2.5 text-sm font-bold text-[#2B2027] transition-colors hover:bg-[#F4DCA6] cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            أضيفي صورة للألبوم
          </button>
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-[#4E3B47] bg-[#33252E]/85 p-4 sm:p-6 lg:p-8">
          {/* Compact, Cute, Cohesive Portrait Grid */}
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {filteredMemories.map((memory) => (
              <article
                key={memory.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#52404B] bg-[#2B2027] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#EDA9BE]/45"
              >
                {/* Activity Title & Category ABOVE the Photo */}
                <div className="flex items-start justify-between gap-2 px-3 pt-3 pb-2 sm:px-3.5 sm:pt-3.5">
                  <button
                    type="button"
                    onClick={() => setActiveMemoryId(memory.id)}
                    className="min-w-0 flex-1 text-right cursor-pointer"
                  >
                    <p className="text-[11px] font-medium text-[#EDD194] truncate">
                      {memory.dateLabel}
                    </p>
                    <h2 className="mt-0.5 font-display text-xs font-bold leading-snug text-[#FAF3F5] group-hover:text-[#EDA9BE] transition-colors line-clamp-2 sm:text-sm">
                      {memory.title}
                    </h2>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(memory.id)}
                    aria-label={memory.isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                      memory.isFavorite
                        ? 'text-[#EDA9BE]'
                        : 'text-[#8C7A82] hover:text-[#EDA9BE]'
                    }`}
                  >
                    <Heart
                      className="h-3.5 w-3.5"
                      fill={memory.isFavorite ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {/* Clean, Cute, Uncluttered Photo Slot */}
                <button
                  type="button"
                  onClick={() => setActiveMemoryId(memory.id)}
                  className="mx-2.5 overflow-hidden rounded-xl bg-[#241A20] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#EDA9BE] sm:mx-3"
                  aria-label={`عرض صورة: ${memory.title}`}
                >
                  <ResilientImage
                    src={memory.imageUrl}
                    alt={memory.title}
                    fallbackTitle={memory.title}
                    className="aspect-[4/5] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                {/* Gentle Pose & Scene Description Underneath */}
                <div className="flex flex-1 flex-col justify-between px-3 pt-2.5 pb-3 sm:px-3.5 sm:pb-3.5">
                  <p className="text-[11px] leading-relaxed text-[#D8C9D0] line-clamp-3 sm:text-xs">
                    {memory.story}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Bottom Subtle Album Bar */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#4E3B47] pt-5 text-xs text-[#CBBAC2]">
            <span>
              اضغطي على أي صورة لتكبيرها وقراءة التفاصيل · عدد الصور:{' '}
              <span className="tabular-nums text-[#FAF3F5]">
                {filteredMemories.length.toLocaleString('ar-EG')}
              </span>
            </span>
            <button
              type="button"
              onClick={onOpenAddMemory}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#EDD194] px-4 py-2 text-xs font-bold text-[#2B2027] transition-colors hover:bg-[#F4DCA6] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              إضافة صورة جديدة
            </button>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {activeMemory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeMemory.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181115]/80 p-4 sm:p-6 backdrop-blur-xs"
          onClick={() => setActiveMemoryId(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#4E3B47] bg-[#362831]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveMemoryId(null)}
              aria-label="إغلاق"
              className="absolute top-4 left-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#2B2027]/90 text-[#FAF3F5] shadow-sm border border-[#56424E] hover:bg-[#46343F] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <ResilientImage
              src={activeMemory.imageUrl}
              alt={activeMemory.title}
              fallbackTitle={activeMemory.title}
              className="max-h-[420px] w-full object-cover object-top"
            />

            <div className="p-6 sm:p-7">
              <div className="flex items-center gap-2 text-xs text-[#CBBAC2]">
                <span>{activeMemory.category}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#EDD194]">{activeMemory.dateLabel}</span>
              </div>

              <h3 className="mt-2.5 font-display text-xl font-bold text-[#FAF3F5] leading-snug sm:text-2xl">
                {activeMemory.title}
              </h3>

              <p className="mt-3 text-sm leading-[1.85] text-[#D8C9D0] sm:text-base">
                {activeMemory.story}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#4E3B47] pt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(activeMemory.id)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer sm:text-sm ${
                      activeMemory.isFavorite
                        ? 'border-[#EDA9BE]/40 bg-[#EDA9BE]/15 text-[#EDA9BE]'
                        : 'border-[#56424E] text-[#FAF3F5] hover:bg-[#46343F]'
                    }`}
                  >
                    <Heart
                      className="h-4 w-4"
                      fill={activeMemory.isFavorite ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                    {activeMemory.isFavorite ? 'مفضلة' : 'تفضيل'}
                  </button>

                  {onUpdateMemoryPhoto && (
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#56424E] bg-[#2B2027] px-3.5 py-2 text-xs font-medium text-[#FAF3F5] hover:bg-[#46343F] sm:text-sm">
                      <Upload className="h-4 w-4 text-[#EDD194]" aria-hidden="true" />
                      تغيير الصورة
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleQuickPhotoReplace(activeMemory.id, e)}
                        className="sr-only"
                      />
                    </label>
                  )}

                  {activeMemory.isCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteMemory(activeMemory.id);
                        setActiveMemoryId(null);
                      }}
                      aria-label="حذف الصورة"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#56424E] px-3.5 py-2 text-xs text-[#CBBAC2] hover:border-red-400/50 hover:bg-red-950/40 hover:text-red-300 cursor-pointer sm:text-sm"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      حذف
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setActiveMemoryId(null)}
                  className="rounded-xl bg-[#EDD194] px-5 py-2 text-xs font-bold text-[#2B2027] hover:bg-[#F4DCA6] cursor-pointer sm:text-sm"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
