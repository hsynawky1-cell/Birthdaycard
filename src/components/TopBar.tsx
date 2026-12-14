import { AppSectionId } from '../types';

interface TopBarProps {
  activeSection: AppSectionId;
  onSelectSection: (section: AppSectionId) => void;
  onOpenAddMemory: () => void;
  onOpenCustomize: () => void;
}

export function TopBar({
  activeSection,
  onSelectSection,
  onOpenAddMemory,
  onOpenCustomize,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#4A3843] bg-[#2B2027]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6 sm:py-3.5 md:gap-8">
        {/* Zone 1: Single-line Brand mark */}
        <button
          type="button"
          onClick={() => onSelectSection('album')}
          className="font-display text-lg font-bold tracking-tight text-[#FAF3F5] whitespace-nowrap shrink-0 cursor-pointer sm:text-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EDA9BE]"
        >
          فجر ديسمبر
        </button>

        {/* Zone 2: Single-line nav links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-3.5 lg:gap-5 text-xs lg:text-sm font-medium text-[#CBBAC2]"
        >
          <button
            type="button"
            onClick={() => onSelectSection('album')}
            className={`hover:text-[#EDA9BE] hover:underline underline-offset-8 decoration-[#EDA9BE] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'album' ? 'text-[#EDD194]' : ''
            }`}
          >
            ألبوم الذكريات
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('overview')}
            className={`hover:text-[#EDA9BE] hover:underline underline-offset-8 decoration-[#EDA9BE] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'overview' ? 'text-[#EDD194]' : ''
            }`}
          >
            صفات ميمي
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('quran')}
            className={`hover:text-[#EDA9BE] hover:underline underline-offset-8 decoration-[#EDA9BE] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'quran' ? 'text-[#EDD194]' : ''
            }`}
          >
            القرآن الكريم
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('duas')}
            className={`hover:text-[#EDA9BE] hover:underline underline-offset-8 decoration-[#EDA9BE] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'duas' ? 'text-[#EDD194]' : ''
            }`}
          >
            الأدعية والتسبيح
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('study')}
            className={`hover:text-[#EDA9BE] hover:underline underline-offset-8 decoration-[#EDA9BE] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'study' ? 'text-[#EDD194]' : ''
            }`}
          >
            تنظيم الوقت
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('alarm')}
            className={`hover:text-[#EDA9BE] hover:underline underline-offset-8 decoration-[#EDA9BE] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'alarm' ? 'text-[#EDD194]' : ''
            }`}
          >
            منبه ميمي
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('companion')}
            className={`hover:text-[#EDA9BE] hover:underline underline-offset-8 decoration-[#EDA9BE] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === 'companion' ? 'text-[#EDD194]' : ''
            }`}
          >
            رفيق ميمي
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenAddMemory}
            className="rounded-xl bg-[#EDD194] px-3.5 py-2 text-xs font-bold text-[#2B2027] transition-colors duration-150 hover:bg-[#F4DCA6] whitespace-nowrap shrink-0 cursor-pointer sm:px-5 sm:py-2.5 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EDD194]"
          >
            أضيفي ذكرى
          </button>
        </div>
      </div>
    </header>
  );
}
