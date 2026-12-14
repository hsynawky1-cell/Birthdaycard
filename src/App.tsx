/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BellRing, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BirthdayCakeHero } from './components/BirthdayCakeHero';
import { BirthdayCountdownStage } from './components/BirthdayCountdownStage';
import { BirthdayLetterStage } from './components/BirthdayLetterStage';
import { BottomSectionNav } from './components/BottomSectionNav';
import { DuasAndTasbeehSection } from './components/DuasAndTasbeehSection';
import { IntroCountdownOverlay } from './components/IntroCountdownOverlay';
import { MemoryGallery } from './components/MemoryGallery';
import { MimiCompanionSection } from './components/MimiCompanionSection';
import { MimiQualitiesSection } from './components/MimiQualitiesSection';
import { AddMemoryModal, CustomizeGiftModal } from './components/Modals';
import { PasscodeLockScreen } from './components/PasscodeLockScreen';
import { QuranSection } from './components/QuranSection';
import { SoundToggle } from './components/SoundToggle';
import { StudyGardenSection } from './components/StudyGardenSection';
import { TopBar } from './components/TopBar';
import { WakeUpAlarmSection } from './components/WakeUpAlarmSection';
import { useStudyAndAlarms } from './hooks/useStudyAndAlarms';
import { AppSectionId, GiftData, GiftProfile, MemoryItem } from './types';
import { alarmAudio } from './utils/alarmAudio';
import { soundEngine } from './utils/soundEngine';
import { loadInitialGiftData, resetGiftData, saveGiftData } from './utils/storage';

export default function App() {
  const [giftData, setGiftData] = useState<GiftData>(() => loadInitialGiftData());
  const [introStep, setIntroStep] = useState<
    'lock' | 'countdown' | 'cake' | 'letter' | 'bdayCountdown' | 'done'
  >('lock');
  const [activeSection, setActiveSection] = useState<AppSectionId>('album');
  const [isAddMemoryOpen, setIsAddMemoryOpen] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const studyAlarms = useStudyAndAlarms();

  useEffect(() => {
    saveGiftData(giftData);
  }, [giftData]);

  useEffect(() => {
    soundEngine.initAutoStartOnSiteOpen();
  }, []);

  const handleToggleMemoryFavorite = (id: string) => {
    setGiftData((prev) => ({
      ...prev,
      memories: prev.memories.map((m) =>
        m.id === id ? { ...m, isFavorite: !m.isFavorite } : m
      ),
    }));
  };

  const handleDeleteMemory = (id: string) => {
    setGiftData((prev) => ({
      ...prev,
      memories: prev.memories.filter((m) => m.id !== id),
    }));
  };

  const handleAddMemory = (newMem: Omit<MemoryItem, 'id' | 'isCustom'>) => {
    const created: MemoryItem = {
      ...newMem,
      id: `mem-${Date.now()}`,
      isCustom: true,
    };
    setGiftData((prev) => ({
      ...prev,
      memories: [created, ...prev.memories],
    }));
    setActiveSection('album');
  };

  const handleUpdateMemoryPhoto = (id: string, imageUrl: string) => {
    setGiftData((prev) => ({
      ...prev,
      memories: prev.memories.map((m) => (m.id === id ? { ...m, imageUrl } : m)),
    }));
  };

  const handleUpdateGiftSettings = (
    profile: GiftProfile,
    introPhotos: GiftData['introPhotos']
  ) => {
    setGiftData((prev) => ({
      ...prev,
      profile,
      introPhotos,
    }));
  };

  const handleUpdateSenderAvatar = (senderAvatarUrl: string | undefined) => {
    setGiftData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        senderAvatarUrl,
      },
    }));
  };

  const handleResetAll = () => {
    const fresh = resetGiftData();
    setGiftData(fresh);
  };

  if (introStep === 'lock') {
    return (
      <PasscodeLockScreen
        appTitle={giftData.profile.appTitle}
        recipientName={giftData.profile.recipientName}
        senderName={giftData.profile.senderName}
        onUnlock={() => setIntroStep('countdown')}
      />
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#2B2027] text-[#FAF3F5]">
      {introStep === 'countdown' && (
        <IntroCountdownOverlay
          recipientName={giftData.profile.recipientName}
          senderName={giftData.profile.senderName}
          appTitle={giftData.profile.appTitle}
          introPhotos={giftData.introPhotos}
          onComplete={() => setIntroStep('cake')}
        />
      )}

      {introStep === 'cake' && (
        <BirthdayCakeHero
          profile={giftData.profile}
          onContinueToLetter={() => setIntroStep('letter')}
        />
      )}

      {introStep === 'letter' && (
        <BirthdayLetterStage
          profile={giftData.profile}
          onContinueToCountdown={() => setIntroStep('bdayCountdown')}
        />
      )}

      {introStep === 'bdayCountdown' && (
        <BirthdayCountdownStage
          profile={giftData.profile}
          onEnterSite={() => {
            setActiveSection('album');
            setIntroStep('done');
            window.scrollTo({ top: 0 });
          }}
        />
      )}

      <TopBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onOpenAddMemory={() => setIsAddMemoryOpen(true)}
        onOpenCustomize={() => setIsCustomizeOpen(true)}
      />

      <main className="pb-6">
        {activeSection === 'album' && (
          <MemoryGallery
            memories={giftData.memories}
            recipientName={giftData.profile.recipientName}
            onToggleFavorite={handleToggleMemoryFavorite}
            onDeleteMemory={handleDeleteMemory}
            onUpdateMemoryPhoto={handleUpdateMemoryPhoto}
            onOpenAddMemory={() => setIsAddMemoryOpen(true)}
          />
        )}

        {activeSection === 'overview' && (
          <MimiQualitiesSection profile={giftData.profile} />
        )}

        {activeSection === 'quran' && <QuranSection />}

        {activeSection === 'duas' && <DuasAndTasbeehSection profile={giftData.profile} />}

        {activeSection === 'study' && (
          <StudyGardenSection
            nowMs={studyAlarms.nowMs}
            garden={studyAlarms.garden}
            timer={studyAlarms.timer}
            onStartTimer={studyAlarms.startTimer}
            onPauseTimer={studyAlarms.pauseTimer}
            onResetTimer={studyAlarms.resetTimer}
            onFinishOpenTimer={studyAlarms.finishOpenTimer}
            onUpdateTimerSettings={studyAlarms.updateTimerSettings}
            onBuyPlantSeed={studyAlarms.buyPlantSeed}
            onPlantSeedInPlot={studyAlarms.plantSeedInPlot}
            onWaterPlot={studyAlarms.waterPlot}
            onClearPlot={studyAlarms.clearPlot}
            onBuyRewardItem={studyAlarms.buyRewardItem}
          />
        )}

        {activeSection === 'alarm' && (
          <WakeUpAlarmSection
            nowMs={studyAlarms.nowMs}
            alarms={studyAlarms.alarms}
            ringingAlarm={studyAlarms.ringingAlarm}
            onAddAlarm={studyAlarms.addAlarm}
            onToggleAlarm={studyAlarms.toggleAlarm}
            onDeleteAlarm={studyAlarms.deleteAlarm}
            onTriggerTestAlarm={studyAlarms.triggerTestAlarm}
            onDismissAlarm={studyAlarms.dismissWakeAlarm}
            onSnoozeAlarm={studyAlarms.snoozeWakeAlarm}
          />
        )}

        {activeSection === 'companion' && (
          <MimiCompanionSection
            recipientName={giftData.profile.recipientName}
            senderName={giftData.profile.senderName}
            senderAvatarUrl={giftData.profile.senderAvatarUrl}
            onUpdateSenderAvatar={handleUpdateSenderAvatar}
            garden={studyAlarms.garden}
          />
        )}
      </main>

      <footer className="border-t border-[#4A3843] bg-[#241A20] pt-8 pb-24 sm:pb-24">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-4 text-center text-xs text-[#CBBAC2] sm:flex-row sm:px-6 sm:text-right">
          <p>
            {giftData.profile.appTitle} · إهداء من {giftData.profile.senderName} إلى أحلى بنوته وشطورتي{' '}
            {giftData.profile.recipientName}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <SoundToggle showLabel />
            <button
              type="button"
              onClick={() => {
                soundEngine.restartMusic();
                setIntroStep('letter');
              }}
              className="hover:text-[#EDA9BE] cursor-pointer"
            >
              قراءة رسالة عيد الميلاد
            </button>
            <button
              type="button"
              onClick={() => setIntroStep('bdayCountdown')}
              className="hover:text-[#EDA9BE] cursor-pointer"
            >
              عداد عيد الميلاد
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.restartMusic();
                setIntroStep('countdown');
              }}
              className="hover:text-[#EDA9BE] cursor-pointer"
            >
              إعادة عرض المقدمة
            </button>
            <button
              type="button"
              onClick={() => {
                alarmAudio.stop();
                soundEngine.restartMusic();
                setIntroStep('lock');
              }}
              className="hover:text-[#EDA9BE] cursor-pointer"
            >
              قفل الموقع
            </button>
            <button
              type="button"
              onClick={() => setIsAddMemoryOpen(true)}
              className="hover:text-[#EDA9BE] cursor-pointer"
            >
              أضيفي ذكرى
            </button>
            <button
              type="button"
              onClick={() => setIsCustomizeOpen(true)}
              className="hover:text-[#EDA9BE] cursor-pointer"
            >
              تخصيص ومشاركة الهدية
            </button>
          </div>
        </div>
      </footer>

      {introStep === 'done' && (
        <BottomSectionNav
          activeSection={activeSection}
          onSelectSection={(sec) => {
            setActiveSection(sec);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {introStep === 'done' && activeSection !== 'companion' && (
        <button
          type="button"
          onClick={() => {
            setActiveSection('companion');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-label={`التحدث مع ${giftData.profile.senderName}`}
          className="fixed bottom-18 left-4 z-30 flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-full border border-[#EDA9BE]/70 bg-[#362630]/95 p-1.5 pl-3.5 text-xs font-bold text-[#FAF3F5] shadow-xl backdrop-blur-md transition-transform hover:scale-105 sm:bottom-20 sm:left-6"
        >
          <img
            src={giftData.profile.senderAvatarUrl || '/assets/aistudio/1797258667772_589e89cc.jpg'}
            alt={giftData.profile.senderName}
            className="h-9 w-9 rounded-full border border-[#EDD194] object-cover"
          />
          <span>سولفي مع {giftData.profile.senderName}</span>
        </button>
      )}

      {isAddMemoryOpen && (
        <AddMemoryModal
          isOpen={isAddMemoryOpen}
          onClose={() => setIsAddMemoryOpen(false)}
          onAdd={handleAddMemory}
        />
      )}

      {isCustomizeOpen && (
        <CustomizeGiftModal
          isOpen={isCustomizeOpen}
          giftData={giftData}
          onClose={() => setIsCustomizeOpen(false)}
          onUpdateGiftSettings={handleUpdateGiftSettings}
          onResetAll={handleResetAll}
        />
      )}

      {/* Global Ringing Overlay (works across all sections) */}
      {(studyAlarms.ringingAlarm || studyAlarms.timer.status === 'ringing') && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="تنبيه الرنين"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#181015]/85 p-4 backdrop-blur-md"
        >
          <div className="w-full max-w-md rounded-3xl border-2 border-[#EDA9BE] bg-gradient-to-b from-[#3E2B37] to-[#2B2027] p-6 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EDA9BE]/20 text-[#EDD194] animate-bounce">
              {studyAlarms.ringingAlarm ? (
                <BellRing className="h-8 w-8" aria-hidden="true" />
              ) : (
                <Sparkles className="h-8 w-8" aria-hidden="true" />
              )}
            </div>

            {studyAlarms.ringingAlarm ? (
              <>
                <p className="text-xs font-bold text-[#EDA9BE]">منبّه الاستيقاظ</p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#FAF3F5]">
                  {studyAlarms.ringingAlarm.label}
                </h2>
                <p className="mt-2 text-sm text-[#CBBAC2]">
                  صباح الخير والبركة يا أحلى ميمي، حان موعد الاستيقاظ!
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={studyAlarms.snoozeWakeAlarm}
                    className="min-h-[46px] flex-1 cursor-pointer rounded-2xl border border-[#614957] bg-[#2B2027] px-4 py-2.5 text-sm font-bold text-[#FAF3F5] hover:border-[#EDA9BE]"
                  >
                    غفوة ٥ دقائق
                  </button>
                  <button
                    type="button"
                    onClick={studyAlarms.dismissWakeAlarm}
                    className="min-h-[46px] flex-1 cursor-pointer rounded-2xl bg-[#EDD194] px-4 py-2.5 text-sm font-bold text-[#2B2027] hover:bg-[#F5DFA9]"
                  >
                    إيقاف المنبّه
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs font-bold text-[#EDD194]">انتهت الجلسة بنجاح!</p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#FAF3F5]">
                  {studyAlarms.timer.lastSummary?.title ?? 'أحسنتِ يا ميمي!'}
                </h2>
                {studyAlarms.timer.lastSummary && (
                  <p className="mt-3 text-sm font-bold text-[#EDA9BE]">
                    +{studyAlarms.timer.lastSummary.pointsEarned.toLocaleString('ar-EG')} نقطة ذهبية
                    {studyAlarms.timer.lastSummary.waterEarned > 0
                      ? ` · +${studyAlarms.timer.lastSummary.waterEarned.toLocaleString('ar-EG')} قطرة ماء لحديقتكِ`
                      : ''}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    studyAlarms.dismissStudyRing();
                    setActiveSection('study');
                  }}
                  className="mt-6 min-h-[46px] w-full cursor-pointer rounded-2xl bg-[#EDD194] px-5 py-3 text-sm font-bold text-[#2B2027] hover:bg-[#F5DFA9]"
                >
                  إيقاف الرنين ومتابعة الحديقة
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
