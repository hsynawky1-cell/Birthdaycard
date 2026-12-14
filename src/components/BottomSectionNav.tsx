import {
  AlarmClock,
  BookOpen,
  Feather,
  HeartHandshake,
  Images,
  MessageCircleHeart,
  Sprout,
} from 'lucide-react';
import { AppSectionId } from '../types';

interface BottomSectionNavProps {
  activeSection: AppSectionId;
  onSelectSection: (section: AppSectionId) => void;
}

const SECTION_ITEMS: Array<{
  id: AppSectionId;
  label: string;
  Icon: typeof Images;
}> = [
  { id: 'album', label: 'ألبومنا', Icon: Images },
  { id: 'overview', label: 'صفات ميمي', Icon: Feather },
  { id: 'quran', label: 'القرآن', Icon: BookOpen },
  { id: 'duas', label: 'الأدعية', Icon: HeartHandshake },
  { id: 'study', label: 'الدراسة', Icon: Sprout },
  { id: 'alarm', label: 'المنبه', Icon: AlarmClock },
  { id: 'companion', label: 'رفيق ميمي', Icon: MessageCircleHeart },
];

export function BottomSectionNav({ activeSection, onSelectSection }: BottomSectionNavProps) {
  return (
    <nav
      aria-label="أقسام البرنامج"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#4E3B47] bg-[#241A20]/95 backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 max-w-[920px] items-center justify-around px-0.5 sm:h-16 sm:px-4">
        {SECTION_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectSection(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1 text-[10px] font-medium transition-colors duration-150 cursor-pointer sm:flex-row sm:gap-1.5 sm:px-2.5 sm:py-2 sm:text-xs whitespace-nowrap ${
                isActive
                  ? 'text-[#EDD194] font-bold'
                  : 'text-[#CBBAC2] hover:text-[#FAF3F5]'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px] ${
                  isActive ? 'text-[#EDA9BE]' : 'text-[#CBBAC2]'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
