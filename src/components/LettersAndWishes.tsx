import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Mail, Plus, Trash2 } from 'lucide-react';
import { LetterItem, WishItem } from '../types';

interface LettersAndWishesProps {
  letters: LetterItem[];
  wishes: WishItem[];
  recipientName: string;
  senderName: string;
  onAddLetter: (promptTitle: string, body: string, signature: string) => void;
  onToggleWish: (id: string) => void;
  onAddWish: (title: string) => void;
  onDeleteWish: (id: string) => void;
}

export function LettersAndWishes({
  letters,
  wishes,
  recipientName,
  senderName,
  onAddLetter,
  onToggleWish,
  onAddWish,
  onDeleteWish,
}: LettersAndWishesProps) {
  const [openLetterId, setOpenLetterId] = useState<string | null>(letters[0]?.id ?? null);
  const [showLetterForm, setShowLetterForm] = useState(false);
  const [letterTitle, setLetterTitle] = useState('');
  const [letterBody, setLetterBody] = useState('');

  const [newWishTitle, setNewWishTitle] = useState('');

  const handleCreateLetter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!letterTitle.trim() || !letterBody.trim()) return;
    onAddLetter(letterTitle.trim(), letterBody.trim(), senderName);
    setLetterTitle('');
    setLetterBody('');
    setShowLetterForm(false);
  };

  const handleCreateWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWishTitle.trim()) return;
    onAddWish(newWishTitle.trim());
    setNewWishTitle('');
  };

  return (
    <section id="letters" className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="grid grid-cols-1 gap-10 md:gap-12 lg:grid-cols-12">
        {/* Letters Column */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#EDA9BE]">مغلفات لطيفة</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#FAF3F5] sm:text-3xl lg:text-4xl">
                رسائل خاصة إلى {recipientName}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowLetterForm((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#56424E] bg-[#362831] px-4 py-2 text-xs font-medium text-[#FAF3F5] hover:bg-[#46343F] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {showLetterForm ? 'إغلاق' : 'اكتبي رسالة'}
            </button>
          </div>

          {showLetterForm && (
            <form
              onSubmit={handleCreateLetter}
              className="mt-6 rounded-3xl border border-[#4E3B47] bg-[#362831] p-6 space-y-4"
            >
              <div>
                <label htmlFor="letter-title" className="block text-xs font-medium text-[#CBBAC2]">
                  عنوان الظرف
                </label>
                <input
                  id="letter-title"
                  type="text"
                  required
                  value={letterTitle}
                  onChange={(e) => setLetterTitle(e.target.value)}
                  placeholder="مثال: افتحيها عندما تتذكرين ضحكتنا"
                  className="mt-1.5 w-full rounded-xl border border-[#56424E] bg-[#2B2027] px-4 py-2.5 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="letter-body" className="block text-xs font-medium text-[#CBBAC2]">
                  كلماتكِ
                </label>
                <textarea
                  id="letter-body"
                  rows={4}
                  required
                  value={letterBody}
                  onChange={(e) => setLetterBody(e.target.value)}
                  placeholder="اكتبي رسالة دافئة إلى ميمي..."
                  className="mt-1.5 w-full rounded-xl border border-[#56424E] bg-[#2B2027] px-4 py-2.5 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowLetterForm(false)}
                  className="rounded-xl border border-[#56424E] px-4 py-2 text-xs font-medium text-[#CBBAC2] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#EDD194] px-5 py-2 text-xs font-bold text-[#2B2027] hover:bg-[#F4DCA6] cursor-pointer"
                >
                  حفظ الرسالة
                </button>
              </div>
            </form>
          )}

          <div className="mt-7 divide-y divide-[#4E3B47] rounded-3xl border border-[#4E3B47] bg-[#362831]">
            {letters.map((letter) => {
              const isOpen = openLetterId === letter.id;
              return (
                <div key={letter.id} className="p-6">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenLetterId(isOpen ? null : letter.id)}
                    className="flex w-full items-center justify-between gap-4 text-right cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#2B2027] text-[#EDA9BE]">
                        <Mail className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#FAF3F5]">
                          {letter.promptTitle}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#CBBAC2]">{letter.writtenDate}</p>
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 shrink-0 text-[#CBBAC2]" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-5 w-5 shrink-0 text-[#CBBAC2]" aria-hidden="true" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="mt-5 border-t border-[#4E3B47] pt-5">
                      <p className="text-base leading-[1.9] text-[#D8C9D0]">{letter.body}</p>
                      <p className="mt-4 font-display text-lg font-bold text-[#EDA9BE]">
                        — {letter.signature}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Shared Cute Wish List Column */}
        <div className="lg:col-span-5">
          <div>
            <p className="text-sm font-medium text-[#EDA9BE]">خططنا اللطيفة معاً</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#FAF3F5] sm:text-3xl">
              أمنياتنا القادمة
            </h2>
          </div>

          <div className="mt-7 rounded-3xl border border-[#4E3B47] bg-[#362831] p-6">
            <form onSubmit={handleCreateWish} className="flex items-center gap-2">
              <input
                type="text"
                value={newWishTitle}
                onChange={(e) => setNewWishTitle(e.target.value)}
                placeholder="أضيفي أمنية أو طلعة لطيفة..."
                className="flex-1 rounded-xl border border-[#56424E] bg-[#2B2027] px-4 py-2.5 text-sm text-[#FAF3F5] placeholder:text-[#96838C] focus:border-[#EDA9BE] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="إضافة أمنية"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDD194] text-[#2B2027] transition-colors hover:bg-[#F4DCA6] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <ul className="mt-5 divide-y divide-[#4E3B47]">
              {wishes.map((wish) => (
                <li key={wish.id} className="flex items-center justify-between gap-3 py-3.5">
                  <button
                    type="button"
                    onClick={() => onToggleWish(wish.id)}
                    className="flex flex-1 items-center gap-3 text-right cursor-pointer"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        wish.done
                          ? 'border-[#EDD194] bg-[#EDD194] text-[#2B2027]'
                          : 'border-[#5C4654] bg-[#2B2027] text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span
                      className={`text-sm leading-relaxed transition-colors ${
                        wish.done ? 'text-[#96838C] line-through' : 'text-[#FAF3F5]'
                      }`}
                    >
                      {wish.title}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteWish(wish.id)}
                    aria-label="حذف الأمنية"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#96838C] hover:bg-[#46343F] hover:text-[#EDA9BE] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
