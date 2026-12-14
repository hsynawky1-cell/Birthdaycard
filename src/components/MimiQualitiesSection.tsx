import { useMemo, useState } from 'react';
import { BookOpen, Crown, Feather, Heart, Plus, Shuffle, Sparkles } from 'lucide-react';
import { GiftProfile } from '../types';

interface MimiQualitiesSectionProps {
  profile: GiftProfile;
}

type TraitCategory =
  | 'الكل'
  | 'دلع الأميرة'
  | 'رقة الغزالة'
  | 'لطف القلب'
  | 'شطارة واجتهاد'
  | 'سحر الحضور';

interface QualityItem {
  id: string;
  category: Exclude<TraitCategory, 'الكل'>;
  title: string;
  detail: string;
}

interface ShortPoem {
  id: string;
  title: string;
  lines: [string, string][];
}

const TRAIT_CATEGORIES: TraitCategory[] = [
  'الكل',
  'دلع الأميرة',
  'رقة الغزالة',
  'لطف القلب',
  'شطارة واجتهاد',
  'سحر الحضور',
];

const PAMPER_MESSAGES: Array<{ nickname: string; line: string }> = [
  {
    nickname: 'مدلّلتي وأميرة فجر ديسمبر',
    line: 'أنتِ مو بس شطورة، أنتِ الدلع كله والبهجة اللي تخلي اليوم كله يبتسم لخاطر عيونج الحلوين.',
  },
  {
    nickname: 'غزالتي الحلوة أم خدود وردية',
    line: 'من حقج تتدللين على الدنيا كلها، لأن ضحكتج الصغيرة تسوى الدنيا وما بيها يا أحلى بنوته.',
  },
  {
    nickname: 'نجمة بيت فجر ديسمبر وبنوتته المدلّلة',
    line: 'كل ما أسمع صوتج أو سوالفج الحلوة أحس الدنيا صارت أهدأ وأرق وألطف.',
  },
  {
    nickname: 'شطورتي وفراشة القلب الرقيقة',
    line: 'تستاهلين ألف كلمة حلوة وألف باقة ورد كل صباح لأن قلبج أبيض وأنقى من المطر.',
  },
  {
    nickname: 'وردة ديسمبر اللي ما تذبل أبداً',
    line: 'دلالج وحركاتج العفوية وبراءة كلامج هي أحلى شيء بهالدنيا، ربي يديمج ويحفظج إلنا.',
  },
  {
    nickname: 'سلطانة اللطف والجمال والرقة',
    line: 'يا بخت كل مكان تدخله ميمي، لأنها تنثر الفرح والطيبة والنعومة وين ما تروح.',
  },
  {
    nickname: 'قمر الشتاء ودفء ديسمبر كله',
    line: 'لو كان للرقة اسم في الدنيا فهو «ميمي»، ولو كان للدلع عنوان فهو ابتسامتج الوردية.',
  },
  {
    nickname: 'أحلى بنوته وشطورة الأيام',
    line: 'خليج دايماً مدلّلة ومرتاحة ومبتسمة، ولا تشيلين هم شي وأنا موجود أشجعج وأدعيلج.',
  },
];

const GAZELLE_POEM_COUPLETS: Array<[string, string]> = [
  ['يا غزالةً في فجرِ ديسمبرَ أشرقتْ', 'فانزاحَ بردُ الكونِ حينَ تبسّمتْ'],
  ['تمشينَ في رفقِ النسيمِ كأنما', 'خطواتُكِ البيضاءُ ورداً أنبتتْ'],
  ['في عينكِ النجلاءِ بحرُ براءةٍ', 'ومدارُ أحلامٍ بهِ قد أبحرتْ'],
  ['خَجِلُ الغزالِ أمامَ لُطفِ حضورِها', 'ومرايا صبحِ الحُسنِ منكِ تعلّمتْ'],
  ['مدلولةُ القلبِ النقيِّ، أميرتي', 'تغدو السعادةُ طوعَ أمرِكِ إنْ رنتْ'],
  ['شطورةُ الأيامِ، أروعُ مجتهدٍ', 'بالعزمِ والإصرارِ مجداً شيّدتْ'],
  ['أمّا عنِ الدلعِ الرقيقِ فجنّةٌ', 'في صوتِها الورديِّ لحناً أبدعتْ'],
  ['ضحكاتُها عطرٌ يرمّمُ خاطري', 'ويُعيدُ للروحِ الصفاءَ إذا غفتْ'],
  ['ألفُ صفاتِ الخيرِ تجتمعُ هنا', 'في اسمِ «ميمي» بالجمالِ تزيّنتْ'],
  ['فاللهُ يحفظُها ويُكرمُ عمرَها', 'ويُديمُ نوراً في خطاها قد نبتْ'],
];

const SHORT_POEMS: ShortPoem[] = [
  {
    id: 'sp-1',
    title: 'وصف الغزالة',
    lines: [
      ['غزالةٌ لو مرّتْ بقلبِ حزينٍ', 'أزهرَ الوردُ فيهِ وطابَ المساءُ'],
      ['كأنّها من ضياءِ الفجرِ قد خُلقتْ', 'في ثغرِها البسماتُ وفي عينِها السناءُ'],
    ],
  },
  {
    id: 'sp-2',
    title: 'شمس ديسمبر',
    lines: [
      ['قالوا شتاءُ البردِ يُطفئُ دفأنا', 'قلتُ استنارَ الكونُ من شمسِ ميمي'],
      ['في خمسةَ عشرَ من ديسمبرَ مولدٌ', 'أهدى الحياةَ أرقَّ قلبٍ رحيمِ'],
    ],
  },
  {
    id: 'sp-3',
    title: 'مدلّلتي الشطورة',
    lines: [
      ['دلعُ الطفولةِ في حديثِكِ سُكّرٌ', 'والطبعُ أرقى من نسيمِ السواقي'],
      ['تمضي إلى القممِ العوالي واثقاً', 'خطوُ الأميرةِ بالطموحِ الباقي'],
    ],
  },
];

const INITIAL_QUALITIES: QualityItem[] = [
  // دلع الأميرة
  { id: 'qd-1', category: 'دلع الأميرة', title: 'مدلّلة فجر ديسمبر الأولى', detail: 'تليق بها كلمات الدلع والاهتمام كما يليق التاج برأس الأميرات.' },
  { id: 'qd-2', category: 'دلع الأميرة', title: 'بنوته تذوّب الحجر برقتها', detail: 'أبسط زعل لطيف منها أو نظرة عتب تتحوّل إلى أحلى موقف كيوت.' },
  { id: 'qd-3', category: 'دلع الأميرة', title: 'صوتها فيه نبرة طفولية محبّبة', detail: 'لما تسولف بحماس أو تدلع بالكلام يضحك القلب قبل الوجه.' },
  { id: 'qd-4', category: 'دلع الأميرة', title: 'تستاهل تدليل كل يوم', detail: 'وجودها بحياتنا يستحق أن تُعامل كالوردة الرقيقة التي نخاف عليها من النسيم.' },
  { id: 'qd-5', category: 'دلع الأميرة', title: 'خجولة ودلوعة بنفس الوقت', detail: 'مزيج لطيف من الحياء الحلو والشقاوة البريئة التي تخطف الروح.' },
  { id: 'qd-6', category: 'دلع الأميرة', title: 'أميرة الفيونكات واللون الوردي', detail: 'كل شيء وردي وناعم وجميل يصير أحلى بمجرد ما تلمسه ميمي.' },
  { id: 'qd-7', category: 'دلع الأميرة', title: 'ابتسامة كأنها قطعة حلوى', detail: 'ضحكتها الصباحية أحلى من الكاكاو الساخن ومن كل حلويات الشتاء.' },
  { id: 'qd-8', category: 'دلع الأميرة', title: 'عزيزة الروح ورفيقة الدلال', detail: 'ما يليق بها إلا الكلام الطيب والحنية والاهتمام بكل تفصيلة صغيرة تحبها.' },
  { id: 'qd-9', category: 'دلع الأميرة', title: 'نظرتها وهي تحضن الدبدوب', detail: 'براءة خالصة تجعل كل من حولها يتمنّى لو يجمع لها سعادة الكون كله.' },
  { id: 'qd-10', category: 'دلع الأميرة', title: 'تتفرّد بنعومة لا تُقلّد', detail: 'كل حركة من يديها الصغيرتين أو إمالة رأسها تزيدها لطافةً ورقة.' },
  { id: 'qd-11', category: 'دلع الأميرة', title: 'ملكة المفاجآت الحلوة', detail: 'تحب الفرح وتفرح من أعماقها لأبسط هدية أو كلمة مكتوبة باسمها.' },
  { id: 'qd-12', category: 'دلع الأميرة', title: 'دلوعة القمر والنجوم', detail: 'حتى نجوم ديسمبر تغار من إشراقة وجهها ودفء حضورها.' },

  // رقة الغزالة
  { id: 'q-1', category: 'رقة الغزالة', title: 'غزالةٌ رائعة الحسن', detail: 'في مشيتها وملامحها رقةٌ وسكينة تشبه الغزالة الوديعة.' },
  { id: 'q-2', category: 'رقة الغزالة', title: 'عيناها ساحرتان', detail: 'نظرة هادئة وصافية تحمل عمقاً وبراءة تأسر القلب.' },
  { id: 'q-3', category: 'رقة الغزالة', title: 'خدودٌ وردية ناعمة', detail: 'تتورّد وجنتاها بخجلٍ لطيف يزيدها جمالاً فوق جمال.' },
  { id: 'q-4', category: 'رقة الغزالة', title: 'ابتسامة تذوّب القلوب', detail: 'ابتسامتها العفوية قادرة على تبديد أي تعب في ثوانٍ.' },
  { id: 'q-5', category: 'رقة الغزالة', title: 'شعرها المتموّج الأنيق', detail: 'إطلالة ناعمة مرتّبة تشبه لوحة فنية كلاسيكية.' },
  { id: 'q-6', category: 'رقة الغزالة', title: 'رقة الصوت والحديث', detail: 'نبرة هادئة ولطيفة تجعل الاستماع إليها راحة للبال.' },
  { id: 'q-7', category: 'رقة الغزالة', title: 'حياءٌ وأدب رفيع', detail: 'خجلها المهذّب يجعل حضورها محبّباً ومحترماً في كل مكان.' },
  { id: 'q-8', category: 'رقة الغزالة', title: 'ذوقٌ فائق في كل تفصيلة', detail: 'تختار أبسط الأشياء بأناقة وتناسق يلفت الأنظار.' },
  { id: 'q-9', category: 'رقة الغزالة', title: 'نضارة الفجر', detail: 'تبدو دائماً مشرقة كأول لحظات الصباح في ديسمبر.' },
  { id: 'q-10', category: 'رقة الغزالة', title: 'حركاتها الكيوت والعفوية', detail: 'أبسط إيماءة منها تمنح الجلسة خفّة وبهجة لا توصف.' },

  // لطف القلب
  { id: 'q-11', category: 'لطف القلب', title: 'أطيب قلب في الدنيا', detail: 'تحب الخير للجميع ولا تحمل في صدرها إلا الصفاء.' },
  { id: 'q-12', category: 'لطف القلب', title: 'حنانٌ يطبطب على الروح', detail: 'تعرف كيف تواسي بكلمة واحدة تجعل الدنيا أهدأ.' },
  { id: 'q-13', category: 'لطف القلب', title: 'وفاءٌ لا يتبدّل', detail: 'صديقة حقيقية تحفظ الودّ وتصون العهد مهما مرّ الوقت.' },
  { id: 'q-14', category: 'لطف القلب', title: 'مسرّتي في كل يوم', detail: 'مجرد سؤالها واطمئنانها يدخل الفرح على القلب.' },
  { id: 'q-15', category: 'لطف القلب', title: 'تقدّر أبسط التفاصيل', detail: 'تفرح من قلبها لأصغر لفتة لطيفة ولا تنسى الجميل.' },
  { id: 'q-16', category: 'لطف القلب', title: 'روحٌ مسامحة ونقية', detail: 'قلبها أبيض يتجاوز الهفوات باللين والمودة.' },
  { id: 'q-17', category: 'لطف القلب', title: 'دعواتها الصادقة', detail: 'تتمنّى النجاح والستر والسعادة لمن حولها بصدق نادر.' },
  { id: 'q-18', category: 'لطف القلب', title: 'دفء المشاعر', detail: 'تشعر معها بأنك لست وحدك أبداً في أي ظرف.' },
  { id: 'q-19', category: 'لطف القلب', title: 'برّها ورعايتها لمن تحب', detail: 'مخلصة في مشاعرها وحريصة على راحة من تعزّهم.' },
  { id: 'q-20', category: 'لطف القلب', title: 'صدق النيّة', detail: 'عفويتها تنبع من قلب سليم خالٍ من التكلّف.' },

  // شطارة واجتهاد
  { id: 'q-21', category: 'شطارة واجتهاد', title: 'أحلى شطورة', detail: 'متفوّقة في خطواتها وتثبت جدارتها في كل تحدٍّ.' },
  { id: 'q-22', category: 'شطارة واجتهاد', title: 'مجتهدة العمر', detail: 'تتعب وتثابر بصمت حتى تصل لأجمل النتائج.' },
  { id: 'q-23', category: 'شطارة واجتهاد', title: 'ذكاء وفطنة سريعة', detail: 'تفهم الأمور بسرعة وتلتقط التفاصيل الدقيقة بلمح البصر.' },
  { id: 'q-24', category: 'شطارة واجتهاد', title: 'إصرارٌ لا ينكسر', detail: 'إذا وضعت هدفاً أمام عينيها واصلت السعي إليه بثقة.' },
  { id: 'q-25', category: 'شطارة واجتهاد', title: 'ترتيب وتنظيم مذهل', detail: 'تحب أن يكون عملها ومكانها في أجمل صورة.' },
  { id: 'q-26', category: 'شطارة واجتهاد', title: 'طموحٌ يليق بأميرة', detail: 'تحلم بأشياء كبيرة وتستعد لها بالعلم والجد.' },
  { id: 'q-27', category: 'شطارة واجتهاد', title: 'حكمة رغم صغر السن', detail: 'تزن كلامها وتتصرف بعقل راجح وقت الحاجة.' },
  { id: 'q-28', category: 'شطارة واجتهاد', title: 'شغف بالتعلّم والتطوّر', detail: 'تسعى دائماً لأن تكون نسخة أفضل وأجمل كل يوم.' },
  { id: 'q-29', category: 'شطارة واجتهاد', title: 'صبرٌ جميل وقت الضغط', detail: 'تتجاوز الأيام الصعبة بابتسامة وأمل وثقة بالله.' },
  { id: 'q-30', category: 'شطارة واجتهاد', title: 'تستحقّ أعلى المراتب', detail: 'كل نجاح تحقّقه هو ثمرة تعبها الطيب ونقاء قلبها.' },

  // سحر الحضور
  { id: 'q-31', category: 'سحر الحضور', title: 'شمس ديسمبر الدافئة', detail: 'وجودها يغيّر الجو كله من برد الشتاء إلى دفء الربيع.' },
  { id: 'q-32', category: 'سحر الحضور', title: 'ضحكتها معدية ومبهجة', detail: 'إذا ضحكت ميمي ضحكت معها كل التفاصيل.' },
  { id: 'q-33', category: 'سحر الحضور', title: 'سوالفها ما تنملّ أبداً', detail: 'الوقت معها يمرّ كأنه دقيقة واحدة من حلاوة حديثها.' },
  { id: 'q-34', category: 'سحر الحضور', title: 'طاقة إيجابية متجددة', detail: 'تبثّ التفاؤل والحيوية في قلب كل من يجلس معها.' },
  { id: 'q-35', category: 'سحر الحضور', title: 'خفّة دم لطيفة', detail: 'عفويتها وقفشاتها البريئة تملأ المكان سروراً.' },
  { id: 'q-36', category: 'سحر الحضور', title: 'قبول ومحبة من الله', detail: 'كل من يعرفها يحبها ويحترمها من اللحظة الأولى.' },
  { id: 'q-37', category: 'سحر الحضور', title: 'زهرة بين الزهور', detail: 'أينما حضرت أضافت للمكان جمالاً وبهجة خاصة.' },
  { id: 'q-38', category: 'سحر الحضور', title: 'ذكرى حلوة في كل موقف', detail: 'كل لحظة معها تتحول إلى حكاية تستحق أن تُروى.' },
  { id: 'q-39', category: 'سحر الحضور', title: 'مباركة ربنا في حياتنا', detail: 'وجودها نعمة كبيرة يُحمد الله عليها صباحاً ومساءً.' },
  { id: 'q-40', category: 'سحر الحضور', title: 'لا شبيه لها في اللطف', detail: 'فريدة في طبعها وضحكتها وحسن خُلقها… إنها ميمي.' },
];

export function MimiQualitiesSection({ profile }: MimiQualitiesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<TraitCategory>('الكل');
  const [qualities, setQualities] = useState<QualityItem[]>(INITIAL_QUALITIES);
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [pamperIndex, setPamperIndex] = useState(0);
  const [pamperCount, setPamperCount] = useState(1);
  const [visibleCount, setVisibleCount] = useState(12);
  const [newTraitTitle, setNewTraitTitle] = useState('');
  const [newTraitDetail, setNewTraitDetail] = useState('');
  const [showAddTrait, setShowAddTrait] = useState(false);
  const [likedPoem, setLikedPoem] = useState(true);

  const filteredQualities = useMemo(() => {
    if (selectedCategory === 'الكل') return qualities;
    return qualities.filter((q) => q.category === selectedCategory);
  }, [qualities, selectedCategory]);

  const displayedQualities = useMemo(
    () => filteredQualities.slice(0, visibleCount),
    [filteredQualities, visibleCount]
  );

  const spotlightTrait = qualities[spotlightIndex % qualities.length];
  const currentPamper = PAMPER_MESSAGES[pamperIndex % PAMPER_MESSAGES.length];

  const handleNextPamper = () => {
    setPamperIndex((prev) => (prev + 1) % PAMPER_MESSAGES.length);
    setPamperCount((c) => c + 1);
  };

  const handleNextSpotlight = () => {
    setSpotlightIndex((prev) => {
      if (qualities.length <= 1) return 0;
      let next = Math.floor(Math.random() * qualities.length);
      if (next === prev) next = (prev + 1) % qualities.length;
      return next;
    });
  };

  const handleAddCustomTrait = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTraitTitle.trim()) return;
    const item: QualityItem = {
      id: `q-custom-${Date.now()}`,
      category: selectedCategory === 'الكل' ? 'دلع الأميرة' : selectedCategory,
      title: newTraitTitle.trim(),
      detail: newTraitDetail.trim() || `صفة دلع وجمال لا تليق إلا بـ ${profile.recipientName}.`,
    };
    setQualities((prev) => [item, ...prev]);
    setNewTraitTitle('');
    setNewTraitDetail('');
    setShowAddTrait(false);
    setSpotlightIndex(0);
  };

  return (
    <section id="qualities" className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
      {/* Section Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium text-[#EDA9BE]">
            القسم الثاني · دلع وصفات وقصيدة في وصف {profile.recipientName}
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold text-[#FAF3F5] text-balance sm:text-3xl lg:text-4xl">
            الغزالة المدلّلة وأجمل صفات {profile.recipientName}
          </h1>
          <p className="mt-1.5 text-xs text-[#CBBAC2] sm:text-sm">
            شعرٌ مخصّص وركن دلع وموسوعة مرتّبة لأحلى بنوتة وشطورة كتبها {profile.senderName}
          </p>
        </div>

        <button
          type="button"
          onClick={handleNextSpotlight}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 self-start rounded-xl bg-[#EDD194] px-5 py-2.5 text-xs font-bold text-[#2B2027] transition-colors hover:bg-[#F4DCA6] cursor-pointer sm:text-sm md:self-auto"
        >
          <Shuffle className="h-4 w-4" aria-hidden="true" />
          اكتشفي صفة جديدة الآن
        </button>
      </div>

      {/* Interactive Pampering ("جرعة دلع") + Spotlight Row */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Pampering Card */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#EDA9BE]/40 bg-gradient-to-br from-[#472A3A] via-[#3A2431] to-[#2D1D27] p-6 shadow-xl lg:col-span-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EDA9BE]">
                <Crown className="h-4 w-4 text-[#EDD194]" aria-hidden="true" />
                ركن دلع {profile.recipientName} الخاص
              </span>
              <span className="text-xs font-medium text-[#EDD194] tabular-nums">
                جرعة #{pamperCount.toLocaleString('ar-EG')}
              </span>
            </div>

            <h2 className="mt-2 font-display text-xl font-bold text-[#FAF3F5] sm:text-2xl">
              «{currentPamper.nickname}»
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#F5CEDB]">
              {currentPamper.line}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#5A394C]/70 pt-3">
            <span className="text-xs text-[#CBBAC2]">من قلب {profile.senderName}</span>
            <button
              type="button"
              onClick={handleNextPamper}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-[#EDA9BE] px-4 py-2 text-xs font-bold text-[#2B2027] transition-transform hover:scale-[1.02] hover:bg-[#F5BCCF]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              دلّعني أكثر يا {profile.senderName}
            </button>
          </div>
        </div>

        {/* Spotlight Card: Random Highlighted Trait */}
        {spotlightTrait && (
          <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#EDA9BE]/25 bg-gradient-to-l from-[#3C2B36] to-[#32242D] p-6 lg:col-span-6">
            <div>
              <p className="text-xs font-medium text-[#EDD194]">
                صفة مختارة · {spotlightTrait.category}
              </p>
              <h2 className="mt-2 font-display text-xl font-bold text-[#FAF3F5] sm:text-2xl">
                «{spotlightTrait.title}»
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#D8C9D0]">
                {spotlightTrait.detail}
              </p>
            </div>
            <div className="flex items-center justify-end border-t border-[#4E3B47] pt-3">
              <button
                type="button"
                onClick={handleNextSpotlight}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#5C4654] bg-[#2B2027] px-4 py-2 text-xs font-medium text-[#FAF3F5] hover:bg-[#41303B] cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5 text-[#EDA9BE]" aria-hidden="true" />
                صفة أخرى
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Poetry Showcase: Dedicated Gazelle Poem + Short Verses */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Full Dedicated Poem Card */}
        <article className="rounded-3xl border border-[#4E3B47] bg-[#362831] p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-center justify-between gap-3 border-b border-[#4E3B47] pb-4">
            <div className="flex items-center gap-2.5">
              <Feather className="h-5 w-5 text-[#EDD194]" aria-hidden="true" />
              <div>
                <p className="text-xs text-[#EDA9BE]">قصيدة مخصّصة</p>
                <h2 className="font-display text-xl font-bold text-[#FAF3F5] sm:text-2xl">
                  يا غزالةً في فجرِ ديسمبر
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLikedPoem((prev) => !prev)}
              aria-label="إعجاب بالقصيدة"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                likedPoem
                  ? 'border-[#EDA9BE]/40 bg-[#EDA9BE]/15 text-[#EDA9BE]'
                  : 'border-[#56424E] bg-[#2B2027] text-[#CBBAC2]'
              }`}
            >
              <Heart
                className="h-4 w-4"
                fill={likedPoem ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="mt-6 space-y-4">
            {GAZELLE_POEM_COUPLETS.map(([first, second], idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-1.5 rounded-2xl bg-[#2B2027]/70 px-4 py-3 text-center sm:grid-cols-2 sm:gap-4 sm:px-5"
              >
                <p className="font-display text-sm font-medium leading-loose text-[#FAF3F5] sm:text-base">
                  {first}
                </p>
                <p className="font-display text-sm font-medium leading-loose text-[#F5CEDB] sm:text-base">
                  {second}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-5 text-left text-xs font-medium text-[#EDD194]">
            نُظمت بكل محبة من {profile.senderName} إلى الغزالة المدلّلة {profile.recipientName}
          </p>
        </article>

        {/* Short Lyrical Verses Column */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2 px-1">
            <BookOpen className="h-4 w-4 text-[#EDA9BE]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#FAF3F5] sm:text-xl">
              مختارات شعرية لطيفة
            </h2>
          </div>

          {SHORT_POEMS.map((poem) => (
            <article
              key={poem.id}
              className="rounded-3xl border border-[#4E3B47] bg-[#362831] p-5 sm:p-6"
            >
              <h3 className="font-display text-base font-bold text-[#EDD194]">
                {poem.title}
              </h3>
              <div className="mt-3 space-y-2.5">
                {poem.lines.map(([a, b], i) => (
                  <div key={i} className="space-y-0.5 text-sm leading-relaxed text-[#FAF3F5]">
                    <p>{a}</p>
                    <p className="text-[#F5CEDB]">{b}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Organized Encyclopedia of Mimi's Qualities */}
      <div className="mt-10 rounded-3xl border border-[#4E3B47] bg-[#33252E]/85 p-5 sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#EDA9BE]">
              موسوعة الدلع واللطف · {qualities.length.toLocaleString('ar-EG')} صفة محفوظة لميمي
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#FAF3F5] sm:text-2xl">
              لماذا {profile.recipientName} مدلّلة ومميّزة عن كل الدنيا؟
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#4E3B47] bg-[#2B2027] p-1.5">
              {TRAIT_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setVisibleCount(12);
                    }}
                    className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#EDD194] text-[#2B2027] font-bold'
                        : 'text-[#CBBAC2] hover:bg-[#3A2B34] hover:text-[#FAF3F5]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowAddTrait((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#5C4654] bg-[#2B2027] px-3.5 py-2 text-xs font-medium text-[#FAF3F5] hover:bg-[#41303B] cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5 text-[#EDD194]" aria-hidden="true" />
              أضيفي صفة
            </button>
          </div>
        </div>

        {showAddTrait && (
          <form
            onSubmit={handleAddCustomTrait}
            className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-[#52404B] bg-[#2B2027] p-4 sm:grid-cols-12 sm:items-end"
          >
            <div className="sm:col-span-4">
              <label htmlFor="trait-title" className="block text-xs text-[#CBBAC2]">
                الصفة الجميلة
              </label>
              <input
                id="trait-title"
                type="text"
                required
                value={newTraitTitle}
                onChange={(e) => setNewTraitTitle(e.target.value)}
                placeholder="مثال: ضحكتها تشفي القلب"
                className="mt-1 w-full rounded-xl border border-[#56424E] bg-[#362831] px-3 py-2 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-6">
              <label htmlFor="trait-detail" className="block text-xs text-[#CBBAC2]">
                وصف لطيف للصفة (اختياري)
              </label>
              <input
                id="trait-detail"
                type="text"
                value={newTraitDetail}
                onChange={(e) => setNewTraitDetail(e.target.value)}
                placeholder="اكتبي جملة لطيفة تصفها..."
                className="mt-1 w-full rounded-xl border border-[#56424E] bg-[#362831] px-3 py-2 text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full rounded-xl bg-[#EDD194] px-4 py-2 text-sm font-bold text-[#2B2027] hover:bg-[#F4DCA6] cursor-pointer"
              >
                إضافة
              </button>
            </div>
          </form>
        )}

        {/* Tidy Grid of Traits */}
        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {displayedQualities.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[#4E3B47] bg-[#2B2027] p-4 sm:p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#CBBAC2]">
                  <span>{item.category}</span>
                  <span className="font-display font-bold text-[#EDD194] tabular-nums">
                    {(idx + 1).toLocaleString('ar-EG').padStart(2, '٠')}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base font-bold text-[#FAF3F5]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#D8C9D0] sm:text-sm">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Show More / Collapse */}
        {filteredQualities.length > 12 && (
          <div className="mt-6 flex justify-center">
            {visibleCount < filteredQualities.length ? (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 12)}
                className="rounded-xl border border-[#5C4654] bg-[#2B2027] px-6 py-2.5 text-xs font-semibold text-[#EDD194] hover:bg-[#41303B] cursor-pointer sm:text-sm"
              >
                عرض المزيد من الصفات ({(filteredQualities.length - visibleCount).toLocaleString('ar-EG')} متبقية)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setVisibleCount(12)}
                className="rounded-xl border border-[#5C4654] bg-[#2B2027] px-6 py-2.5 text-xs font-medium text-[#CBBAC2] hover:bg-[#41303B] cursor-pointer sm:text-sm"
              >
                طيّ القائمة
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
