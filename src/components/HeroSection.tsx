import { useMemo } from 'react';
import { HERO_IMAGE_PATH } from '../data/defaultGift';
import { GiftProfile } from '../types';
import { getBirthdayDetails } from '../utils/age';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  profile: GiftProfile;
  memoriesCount: number;
  jarCount: number;
  completedWishesCount: number;
  totalWishesCount: number;
  onCustomizeClick: () => void;
  onGoToJar: () => void;
}

function daysBetween(startDateStr: string, endDate: Date): number {
  const start = new Date(startDateStr);
  if (Number.isNaN(start.getTime())) return 0;
  const diffMs = endDate.getTime() - start.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export function HeroSection({
  profile,
  memoriesCount,
  jarCount,
  completedWishesCount,
  totalWishesCount,
  onCustomizeClick,
  onGoToJar,
}: HeroSectionProps) {
  const now = useMemo(() => new Date(), []);
  const friendshipDays = useMemo(
    () => daysBetween(profile.friendshipStartDate, now),
    [profile.friendshipStartDate, now]
  );
  const birthday = useMemo(
    () => getBirthdayDetails(profile.birthDate, now),
    [profile.birthDate, now]
  );

  return (
    <section
      id="top"
      className="mx-auto max-w-[1200px] px-4 pt-6 pb-10 sm:px-6 sm:pt-10 sm:pb-14 lg:pt-14 lg:pb-16"
    >
      <div className="grid grid-cols-1 gap-6 md:gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between rounded-3xl border border-[#4E3B47] bg-[#362831] p-6 sm:p-8 lg:col-span-6 lg:p-11">
          <div>
            <p className="text-xs font-medium text-[#EDA9BE] sm:text-sm">{profile.heroKicker}</p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-[1.32] text-[#FAF3F5] text-balance sm:text-4xl lg:text-5xl">
              {profile.appTitle}
            </h2>
            <p className="mt-4 text-sm leading-[1.85] text-[#D8C9D0] max-w-[50ch] sm:mt-5 sm:text-base">
              {profile.dedicationMessage}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#4E3B47] pt-5 sm:mt-9 sm:gap-3.5 sm:pt-6">
            <button
              type="button"
              onClick={onGoToJar}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#EDD194] px-5 py-2.5 text-sm font-bold text-[#2B2027] transition-colors duration-150 hover:bg-[#F4DCA6] whitespace-nowrap shrink-0 cursor-pointer sm:px-6"
            >
              اسحبي بطاقة لطيفة
            </button>
            <button
              type="button"
              onClick={onCustomizeClick}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#5C4654] bg-[#2B2027] px-4 py-2.5 text-sm font-medium text-[#FAF3F5] transition-colors duration-150 hover:bg-[#41303B] whitespace-nowrap shrink-0 cursor-pointer sm:px-5"
            >
              تعديل الإهداء
            </button>
            <span className="text-xs text-[#CBBAC2] sm:mr-auto whitespace-nowrap">
              بكل حب · {profile.senderName}
            </span>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#4E3B47] bg-[#362831] lg:col-span-6">
          <ResilientImage
            src={HERO_IMAGE_PATH}
            alt={`لوحة فجر ديسمبر التذكارية المهداة إلى ${profile.recipientName}`}
            fallbackTitle={profile.appTitle}
            className="h-64 w-full object-cover sm:h-80 md:h-96 lg:h-full"
          />
        </div>
      </div>

      {/* Full-width 4-column milestone strip */}
      <div className="mt-6 grid grid-cols-2 gap-5 border-y border-[#4A3843] py-5 sm:mt-8 sm:py-6 md:grid-cols-4 md:gap-6 lg:gap-8">
        <div>
          <p className="text-xs font-medium text-[#CBBAC2]">أيام صداقتنا الجميلة</p>
          <p className="mt-1.5 font-display text-xl font-bold text-[#FAF3F5] tabular-nums sm:text-2xl">
            {friendshipDays.toLocaleString('ar-EG')} يوم
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#CBBAC2]">ذكرياتنا اللطيفة</p>
          <p className="mt-1.5 font-display text-xl font-bold text-[#FAF3F5] tabular-nums sm:text-2xl">
            {memoriesCount.toLocaleString('ar-EG')} ذكرى
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#CBBAC2]">صندوق الدعوات والأمنيات</p>
          <p className="mt-1.5 font-display text-xl font-bold text-[#FAF3F5] tabular-nums sm:text-2xl">
            {jarCount.toLocaleString('ar-EG')} بطاقة · {completedWishesCount}/{totalWishesCount}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#CBBAC2] truncate" title={profile.nextOccasionTitle}>
            {profile.nextOccasionTitle}
          </p>
          <p className="mt-1.5 font-display text-xl font-bold text-[#EDA9BE] tabular-nums sm:text-2xl">
            {birthday.isBirthdayToday
              ? 'اليوم عيد ميلادها!'
              : `باقي ${birthday.daysUntilBirthday.toLocaleString('ar-EG')} ${
                  birthday.daysUntilBirthday === 2 ? 'يومين' : 'أيام'
                }`}
          </p>
        </div>
      </div>
    </section>
  );
}
