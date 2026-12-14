import { useState } from 'react';
import { Heart, Plus, Shuffle } from 'lucide-react';
import { JarNote } from '../types';

interface HappinessJarProps {
  notes: JarNote[];
  recipientName: string;
  onAddNote: (text: string, tag: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function HappinessJar({
  notes,
  recipientName,
  onAddNote,
  onToggleFavorite,
}: HappinessJarProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showAllNotes, setShowAllNotes] = useState(false);
  const [newText, setNewText] = useState('');
  const [newTag, setNewTag] = useState('دعوة لطيفة');
  const [flipKey, setFlipKey] = useState(0);

  const safeIndex = notes.length > 0 ? currentIndex % notes.length : 0;
  const activeNote = notes[safeIndex];

  const handleDrawRandom = () => {
    if (notes.length <= 1) return;
    let next = Math.floor(Math.random() * notes.length);
    if (next === safeIndex) {
      next = (safeIndex + 1) % notes.length;
    }
    setCurrentIndex(next);
    setFlipKey((k) => k + 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    onAddNote(newText.trim(), newTag.trim() || 'بطاقة لطيفة');
    setNewText('');
    setShowAddForm(false);
    setCurrentIndex(0);
    setFlipKey((k) => k + 1);
  };

  return (
    <section id="jar" className="border-y border-[#4A3843] bg-[#33252E] py-12 sm:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#EDA9BE]">مباركة ربنا · جرعة لطف</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#FAF3F5] text-balance sm:text-3xl lg:text-4xl">
              صندوق السعادة والدعوات لـ {recipientName}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#D8C9D0] sm:text-base">
              كلما فتحتِ البرنامج، اسحبي بطاقة جديدة لتقرئي دعوة صادقة أو عبارة لطيفة تذكّركِ كم أنتِ غالية وعزيزة على قلبي.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDrawRandom}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#EDD194] px-5 py-2.5 text-sm font-bold text-[#2B2027] transition-colors duration-150 hover:bg-[#F4DCA6] cursor-pointer whitespace-nowrap shrink-0 sm:px-6"
              >
                <Shuffle className="h-4 w-4" aria-hidden="true" />
                اسحبي بطاقة جديدة
              </button>

              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#5C4654] bg-[#2B2027] px-4 py-2.5 text-sm font-medium text-[#FAF3F5] transition-colors hover:bg-[#41303B] cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {showAddForm ? 'إلغاء' : 'أضيفي بطاقة'}
              </button>
            </div>

            <div className="mt-5 flex items-center gap-4 text-xs text-[#CBBAC2]">
              <span className="tabular-nums">عدد البطاقات: {notes.length.toLocaleString('ar-EG')}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setShowAllNotes((prev) => !prev)}
                className="font-medium text-[#FAF3F5] underline underline-offset-4 hover:text-[#EDA9BE] cursor-pointer"
              >
                {showAllNotes ? 'إخفاء كل البطاقات' : 'عرض كل البطاقات'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            {showAddForm ? (
              <form
                onSubmit={handleSubmit}
                className="rounded-3xl border border-[#4E3B47] bg-[#2B2027] p-7 sm:p-9"
              >
                <h3 className="font-display text-2xl font-bold text-[#FAF3F5]">
                  أضيفي بطاقة لطيفة لـ {recipientName}
                </h3>
                <div className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="jar-tag" className="block text-xs font-medium text-[#CBBAC2]">
                      نوع البطاقة
                    </label>
                    <input
                      id="jar-tag"
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      placeholder="مثال: دعوة من القلب"
                      className="mt-1.5 w-full rounded-xl border border-[#56424E] bg-[#362831] px-4 py-2.5 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="jar-text" className="block text-xs font-medium text-[#CBBAC2]">
                      النص
                    </label>
                    <textarea
                      id="jar-text"
                      rows={3}
                      required
                      value={newText}
                      onChange={(e) => setNewText(e.target.value)}
                      placeholder="اكتبي دعوة أو كلمة حلوة تفرح قلب ميمي..."
                      className="mt-1.5 w-full rounded-xl border border-[#56424E] bg-[#362831] px-4 py-2.5 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="rounded-xl border border-[#56424E] bg-[#362831] px-4 py-2 text-sm font-medium text-[#CBBAC2] hover:text-[#FAF3F5] cursor-pointer"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#EDD194] px-5 py-2 text-sm font-bold text-[#2B2027] hover:bg-[#F4DCA6] cursor-pointer"
                    >
                      حفظ البطاقة
                    </button>
                  </div>
                </div>
              </form>
            ) : activeNote ? (
              <div
                key={flipKey}
                className="flex min-h-[260px] flex-col justify-between rounded-3xl border border-[#4E3B47] bg-[#2B2027] p-8 sm:p-10 transition-opacity duration-200"
              >
                <div className="flex items-center justify-between text-xs text-[#CBBAC2]">
                  <span>
                    {activeNote.tag} · بطاقة {(safeIndex + 1).toLocaleString('ar-EG')} من{' '}
                    {notes.length.toLocaleString('ar-EG')}
                  </span>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(activeNote.id)}
                    aria-label={activeNote.isFavorite ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                      activeNote.isFavorite
                        ? 'border-[#EDA9BE]/40 bg-[#EDA9BE]/15 text-[#EDA9BE]'
                        : 'border-[#56424E] bg-[#362831] text-[#CBBAC2] hover:text-[#EDA9BE]'
                    }`}
                  >
                    <Heart
                      className="h-4 w-4"
                      fill={activeNote.isFavorite ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <blockquote className="my-6 font-display text-2xl font-bold leading-[1.65] text-[#FAF3F5] sm:text-3xl">
                  «{activeNote.text}»
                </blockquote>

                <div className="flex items-center justify-between border-t border-[#4E3B47] pt-4 text-xs text-[#CBBAC2]">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentIndex((prev) => (prev - 1 + notes.length) % notes.length)
                    }
                    className="font-medium text-[#FAF3F5] hover:text-[#EDA9BE] cursor-pointer"
                  >
                    البطاقة السابقة
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((prev) => (prev + 1) % notes.length)}
                    className="font-medium text-[#FAF3F5] hover:text-[#EDA9BE] cursor-pointer"
                  >
                    البطاقة التالية
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {showAllNotes && (
          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#4E3B47] pt-8 sm:grid-cols-2 lg:grid-cols-3">
            {notes.map((note, idx) => (
              <div
                key={note.id}
                className="flex flex-col justify-between rounded-2xl border border-[#4E3B47] bg-[#2B2027] p-5"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#CBBAC2]">
                    <span>
                      {(idx + 1).toLocaleString('ar-EG')} · {note.tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(note.id)}
                      aria-label="تفضيل البطاقة"
                      className="text-[#EDA9BE] cursor-pointer"
                    >
                      <Heart
                        className="h-4 w-4"
                        fill={note.isFavorite ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#FAF3F5]">{note.text}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
