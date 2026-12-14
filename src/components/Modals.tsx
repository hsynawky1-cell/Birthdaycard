import { useEffect, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Upload, X } from 'lucide-react';
import { GiftData, GiftProfile, MemoryCategory, MemoryItem } from '../types';
import { createShareableGiftUrl } from '../utils/storage';

interface AddMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (memory: Omit<MemoryItem, 'id' | 'isCustom'>) => void;
}

const MEMORY_CATEGORIES: Exclude<MemoryCategory, 'الكل'>[] = [
  'قهوة وحلوى',
  'لحظات دافئة',
  'ضحكاتنا',
  'أيام مميزة',
];

export function AddMemoryModal({ isOpen, onClose, onAdd }: AddMemoryModalProps) {
  const [title, setTitle] = useState('');
  const [dateLabel, setDateLabel] = useState('اليوم');
  const [category, setCategory] = useState<Exclude<MemoryCategory, 'الكل'>>('ضحكاتنا');
  const [story, setStory] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !story.trim()) return;
    onAdd({
      title: title.trim(),
      dateLabel: dateLabel.trim() || 'ذكرى جديدة',
      category,
      story: story.trim(),
      imageUrl,
      isFavorite: false,
    });
    setTitle('');
    setDateLabel('اليوم');
    setStory('');
    setImageUrl(undefined);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="إضافة ذكرى لطيفة"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181115]/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#4E3B47] bg-[#362831] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#4E3B47] pb-4">
          <h2 className="font-display text-2xl font-bold text-[#FAF3F5]">إضافة ذكرى لطيفة</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#CBBAC2] hover:bg-[#46343F] hover:text-[#FAF3F5] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="mem-title" className="block text-xs font-medium text-[#CBBAC2]">
              عنوان الذكرى
            </label>
            <input
              id="mem-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: كوفي الصباح مع ميمي"
              className="mt-1.5 w-full rounded-xl border border-[#56424E] bg-[#2B2027] px-4 py-2.5 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="mem-category" className="block text-xs font-medium text-[#CBBAC2]">
                التصنيف
              </label>
              <select
                id="mem-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as Exclude<MemoryCategory, 'الكل'>)
                }
                className="mt-1.5 w-full rounded-xl border border-[#56424E] bg-[#2B2027] px-3.5 py-2.5 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
              >
                {MEMORY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mem-date" className="block text-xs font-medium text-[#CBBAC2]">
                التاريخ أو اليوم
              </label>
              <input
                id="mem-date"
                type="text"
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                placeholder="مثال: ١٥ كانون الأول ٢٠٢٦"
                className="mt-1.5 w-full rounded-xl border border-[#56424E] bg-[#2B2027] px-4 py-2.5 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="mem-story" className="block text-xs font-medium text-[#CBBAC2]">
              تفاصيل الموقف الحلو
            </label>
            <textarea
              id="mem-story"
              rows={4}
              required
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="اكتبي تفاصيل هذا اليوم اللطيف..."
              className="mt-1.5 w-full rounded-xl border border-[#56424E] bg-[#2B2027] px-4 py-2.5 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="mem-photo"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#5C4654] bg-[#2B2027] px-4 py-3 text-xs font-medium text-[#CBBAC2] hover:border-[#EDA9BE] hover:text-[#FAF3F5]"
            >
              <Upload className="h-4 w-4 text-[#EDA9BE]" aria-hidden="true" />
              {imageUrl ? 'تم اختيار صورة (اضغطي للتغيير)' : 'أضيفي صورة من جهازكِ (اختياري)'}
            </label>
            <input
              id="mem-photo"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#4E3B47] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#56424E] px-4 py-2.5 text-sm font-medium text-[#CBBAC2] hover:text-[#FAF3F5] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#EDD194] px-6 py-2.5 text-sm font-bold text-[#2B2027] hover:bg-[#F4DCA6] cursor-pointer"
            >
              حفظ الذكرى
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface CustomizeGiftModalProps {
  isOpen: boolean;
  giftData: GiftData;
  onClose: () => void;
  onUpdateGiftSettings: (
    profile: GiftProfile,
    introPhotos: GiftData['introPhotos']
  ) => void;
  onResetAll: () => void;
}

export function CustomizeGiftModal({
  isOpen,
  giftData,
  onClose,
  onUpdateGiftSettings,
  onResetAll,
}: CustomizeGiftModalProps) {
  const [formState, setFormState] = useState<GiftProfile>(giftData.profile);
  const [introPhotosState, setIntroPhotosState] = useState<GiftData['introPhotos']>(
    giftData.introPhotos
  );
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGiftSettings(formState, introPhotosState);
    onClose();
  };

  const handleIntroPhotoUpload = (
    num: '3' | '2' | '1',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const resultUrl = reader.result;
        setIntroPhotosState((prev) =>
          prev.map((item) => (item.number === num ? { ...item, imageUrl: resultUrl } : item))
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopyShareLink = async () => {
    const updatedData: GiftData = {
      ...giftData,
      profile: formState,
      introPhotos: introPhotosState,
    };
    onUpdateGiftSettings(formState, introPhotosState);
    const url = createShareableGiftUrl(updatedData);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      window.location.hash = url.split('#')[1] ?? '';
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          { ...giftData, profile: formState, introPhotos: introPhotosState },
          null,
          2
        ),
      ],
      {
        type: 'application/json',
      }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fajr-december-${formState.recipientName}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="تخصيص الهدية ومشاركتها"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181115]/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#4E3B47] bg-[#362831] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#4E3B47] pb-4">
          <h2 className="font-display text-2xl font-bold text-[#FAF3F5]">
            تخصيص الإهداء ومشاركته
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#CBBAC2] hover:bg-[#46343F] hover:text-[#FAF3F5] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-recipient" className="block text-xs font-medium text-[#CBBAC2]">
                اسم الصديقة
              </label>
              <input
                id="prof-recipient"
                type="text"
                required
                value={formState.recipientName}
                onChange={(e) => setFormState({ ...formState, recipientName: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#56424E] bg-[#2B2027] px-4 py-2.5 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-sender" className="block text-xs font-medium text-[#CBBAC2]">
                اسم المُهدي / التوقيع
              </label>
              <input
                id="prof-sender"
                type="text"
                required
                value={formState.senderName}
                onChange={(e) => setFormState({ ...formState, senderName: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#56424E] bg-[#2B2027] px-4 py-2.5 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#4E3B47] bg-[#2B2027] p-3">
            <div className="flex items-center gap-3">
              {formState.senderAvatarUrl ? (
                <img
                  src={formState.senderAvatarUrl}
                  alt="صورة المُهدي"
                  className="h-11 w-11 rounded-full border border-[#EDA9BE] object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#56424E] bg-[#362831] text-xs font-bold text-[#EDD194]">
                  {formState.senderName.slice(0, 1)}
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-[#FAF3F5]">صورتكِ/صورتك على الرفيق الذكي</p>
                <p className="text-[11px] text-[#CBBAC2]">تظهر بجانب ردود {formState.senderName} لميمي</p>
              </div>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#56424E] bg-[#362831] px-3 py-1.5 text-xs font-medium text-[#EDD194] hover:border-[#EDA9BE]">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              {formState.senderAvatarUrl ? 'تغيير الصورة' : 'رفع صورتي'}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === 'string') {
                      setFormState((prev) => ({ ...prev, senderAvatarUrl: reader.result as string }));
                    }
                  };
                  reader.readAsDataURL(file);
                }}
                className="sr-only"
              />
            </label>
          </div>

          <div>
            <label htmlFor="prof-title" className="block text-xs font-medium text-[#CBBAC2]">
              اسم البرنامج
            </label>
            <input
              id="prof-title"
              type="text"
              required
              value={formState.appTitle}
              onChange={(e) => setFormState({ ...formState, appTitle: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#56424E] bg-[#2B2027] px-4 py-2.5 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-dedication" className="block text-xs font-medium text-[#CBBAC2]">
              رسالة الإهداء الافتتاحية
            </label>
            <textarea
              id="prof-dedication"
              rows={3}
              required
              value={formState.dedicationMessage}
              onChange={(e) => setFormState({ ...formState, dedicationMessage: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#56424E] bg-[#2B2027] px-4 py-2.5 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
            />
          </div>

          {/* Intro Photo Cards Customization */}
          <div className="border-t border-[#4E3B47] pt-4">
            <p className="text-xs font-semibold text-[#FAF3F5]">
              صور وعبارات شاشة الأرقام الترحيبية (3، 2، 1)
            </p>
            <div className="mt-3 space-y-3">
              {introPhotosState.map((item) => (
                <div
                  key={item.number}
                  className="flex flex-col gap-2 rounded-xl border border-[#4E3B47] bg-[#2B2027] p-3 sm:flex-row sm:items-center"
                >
                  <span className="font-display text-lg font-bold text-[#EDA9BE] w-6 text-center shrink-0 tabular-nums">
                    {item.number}
                  </span>
                  <input
                    type="text"
                    value={item.caption}
                    onChange={(e) =>
                      setIntroPhotosState((prev) =>
                        prev.map((p) =>
                          p.number === item.number ? { ...p, caption: e.target.value } : p
                        )
                      )
                    }
                    className="flex-1 rounded-lg border border-[#56424E] bg-[#362831] px-3 py-1.5 text-xs text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
                    aria-label={`عبارة الرقم ${item.number}`}
                  />
                  <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#56424E] bg-[#362831] px-3 py-1.5 text-xs font-medium text-[#CBBAC2] hover:text-[#EDA9BE] shrink-0">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    تغيير الصورة
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleIntroPhotoUpload(item.number, e)}
                      className="sr-only"
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-birth" className="block text-xs font-medium text-[#CBBAC2]">
                تاريخ ميلاد ميمي
              </label>
              <input
                id="prof-birth"
                type="date"
                value={formState.birthDate}
                onChange={(e) => setFormState({ ...formState, birthDate: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#56424E] bg-[#2B2027] px-4 py-2.5 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-start" className="block text-xs font-medium text-[#CBBAC2]">
                تاريخ بداية الصداقة
              </label>
              <input
                id="prof-start"
                type="date"
                value={formState.friendshipStartDate}
                onChange={(e) =>
                  setFormState({ ...formState, friendshipStartDate: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#56424E] bg-[#2B2027] px-4 py-2.5 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#4E3B47] pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#56424E] bg-[#2B2027] px-3.5 py-2 text-xs font-medium text-[#FAF3F5] hover:bg-[#46343F] cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    تم نسخ الرابط
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    نسخ رابط لميمي
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#56424E] bg-[#2B2027] px-3.5 py-2 text-xs font-medium text-[#CBBAC2] hover:text-[#FAF3F5] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                حفظ نسخة
              </button>

              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#56424E] bg-[#2B2027] px-3.5 py-2 text-xs font-medium text-[#CBBAC2] hover:text-red-300 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                استعادة
              </button>
            </div>

            <button
              type="submit"
              className="rounded-xl bg-[#EDD194] px-6 py-2.5 text-sm font-bold text-[#2B2027] hover:bg-[#F4DCA6] cursor-pointer"
            >
              حفظ التعديلات
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
