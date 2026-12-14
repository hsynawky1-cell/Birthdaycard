import {
  BookHeart,
  Check,
  Copy,
  Heart,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { GiftProfile } from '../types';

interface DuasAndTasbeehSectionProps {
  profile: GiftProfile;
}

type DuaCategory =
  | 'سعادة القلب'
  | 'توفيق واجتهاد'
  | 'حفظ ورعاية'
  | 'راحة البال'
  | 'مباركة ربنا'
  | 'أذكار الصباح والمساء';

type FilterTab = 'الكل' | DuaCategory | 'المفضلة' | 'أدعيتنا الخاصة';

type DhikrId =
  | 'tasbeeh'
  | 'tahmid'
  | 'istighfar'
  | 'takbir'
  | 'tahlil'
  | 'salawat'
  | 'custom';

interface DhikrDefinition {
  id: DhikrId;
  shortLabel: string;
  phrase: string;
  virtue: string;
}

interface DuaEntry {
  id: string;
  category: DuaCategory;
  text: string;
  isSignature?: boolean;
  isCustom?: boolean;
}

interface CustomDuaStored {
  id: string;
  category: DuaCategory;
  text: string;
}

interface DuasTasbeehStorage {
  counts: Record<DhikrId, number>;
  activeDhikr: DhikrId;
  roundCount: number;
  roundTarget: 33 | 99 | 100 | 0;
  customPhrase: string;
  soundEnabled: boolean;
  ameenCount: number;
  favoriteIds: string[];
  customDuas: CustomDuaStored[];
}

const STORAGE_KEY = 'fajr_december_duas_tasbeeh_v1';

const DHIKR_LIST: DhikrDefinition[] = [
  {
    id: 'tasbeeh',
    shortLabel: 'التسبيح',
    phrase: 'سبحان الله',
    virtue: 'تنزيهٌ لله وتنويرٌ للقلب',
  },
  {
    id: 'tahmid',
    shortLabel: 'الحمد',
    phrase: 'الحمد لله',
    virtue: 'تملأ الميزان وتزيد النِّعَم',
  },
  {
    id: 'istighfar',
    shortLabel: 'الاستغفار',
    phrase: 'أستغفر الله العظيم',
    virtue: 'يفتح أبواب الفرج والرزق والسكينة',
  },
  {
    id: 'takbir',
    shortLabel: 'التكبير',
    phrase: 'الله أكبر',
    virtue: 'يملأ النفس عزةً ويقينًا بالله',
  },
  {
    id: 'tahlil',
    shortLabel: 'التهليل',
    phrase: 'لا إله إلا الله',
    virtue: 'أفضل الذكر وتجديدٌ للإيمان',
  },
  {
    id: 'salawat',
    shortLabel: 'الصلاة على النبي',
    phrase: 'اللهم صلِّ وسلِّم على نبينا محمد',
    virtue: 'صلاةٌ واحدةٌ بعشرٍ من الله تعالى',
  },
  {
    id: 'custom',
    shortLabel: 'ذكر مخصّص',
    phrase: 'سبحان الله وبحمده، سبحان الله العظيم',
    virtue: 'كلمتان خفيفتان على اللسان ثقيلتان في الميزان',
  },
];

const DUA_CATEGORIES: DuaCategory[] = [
  'سعادة القلب',
  'توفيق واجتهاد',
  'حفظ ورعاية',
  'راحة البال',
  'مباركة ربنا',
  'أذكار الصباح والمساء',
];

const OPENINGS = [
  'اللهم يا واسع الرحمة والفضل',
  'يا ربّ السماوات والأرض وربّ كل شيء',
  'اللهم يا لطيفًا بعبادك ويا مالك القلوب',
  'يا حيّ يا قيّوم برحمتك نستغيث',
  'اللهم يا ودود يا ذا العرش المجيد',
  'يا ربّنا الكريم يا مجيب دعوة الداعين',
];

const CLOSINGS = [
  'إنك على كل شيء قدير وبعبادك لطيف خبير',
  'واكتب لها الخير كله عاجله وآجله',
  'يا أرحم الراحمين ويا أكرم الأكرمين',
  'برحمتك التي وسعت كل شيء يا رب العالمين',
  'يا سميع الدعاء ويا قريبًا مجيبًا',
];

function buildPetitionsByCategory(name: string): Record<DuaCategory, string[]> {
  return {
    'سعادة القلب': [
      `أسعد قلب ${name} سعادةً لا تشقى بعدها أبدًا واجعل الفرح رفيق أيامها`,
      `أدخل البسمة على وجه ${name} الجميل ولا ترها حزنًا ولا همًا ما حييت`,
      `أقرّ عين ${name} بكل ما تتمنى واجعل قلبها عامرًا بالسرور والرضا`,
      `بدّل كل تعبٍ مرّ على ${name} فرحًا يغمر روحها وضحكةً تضيء دنيتها`,
      `اجعل ${name} من أسعد خلقك في الدنيا والآخرة وارزقها جبرًا يبكيها فرحًا`,
      `أفض على قلب ${name} من بشائر الخير ما ينسيها كل ضيقٍ أو قلق`,
      `زيّن أيام ${name} بأجمل اللحظات واحفظ بسمتها النقية من كل كدر`,
      `املأ حياة ${name} أخبارًا تسرّ خاطرها وأحداثًا تطمئن بها روحها`,
      `هب لـ${name} من لدنك سعادةً دائمةً تشرق بها صباحاتها ومساءاتها`,
    ],
    'توفيق واجتهاد': [
      `وفّق ${name} في دراستها وعلمها وافتح لها فتوح العارفين واجعل الصعب عليها يسيرًا`,
      `اشرح صدر ${name} للحفظ والفهم وبارك لها في وقتها وجهدها وتعبها`,
      `بلّغ ${name} أعلى المراتب في علمها ومستقبلها وحقّق لها كل حلمٍ تسعى إليه`,
      `نوّر بصيرة ${name} عند المذاكرة والاختبارات وذكّرها ما نسيت وعلّمها ما جهلت`,
      `سدّد خطى ${name} نحو النجاح والتفوق واجعل كل خطوةٍ تخطوها رفعةً لها`,
      `أعن ${name} على الاجتهاد والمثابرة ولا تضيّع لها تعبًا ولا سهرًا أبدًا`,
      `اجعل العلم نافعًا لـ${name} وافتح لها من أبواب التوفيق ما لم تحتسب`,
      `ثبّت تركيز ${name} وقوِّ همتها وارزقها فرحة الإنجاز والتميّز في كل مجال`,
      `اجعل مستقبل ${name} مشرقًا بالنجاحات مكللًا بالبركة والتيسير من عندك`,
    ],
    'حفظ ورعاية': [
      `احفظ ${name} بعينك التي لا تنام واكنفها بركنك الذي لا يُرام في كل وقتٍ وحين`,
      `اصرف عن ${name} كل سوءٍ وشرٍّ وحسدٍ وضيقٍ وكن لها حافظًا ومعينًا`,
      `استودعتك يا الله قلب ${name} وعافيتها وضحكتها وأيامها فأحسن حفظها`,
      `حط ${name} بملائكة الرحمة واحرسها من كل أذى يمسّ جسدها أو روحها`,
      `ألبس ${name} ثوب الصحة والعافية الدائمة وباعد بينها وبين كل مرضٍ أو تعب`,
      `احمِ ${name} في حلّها وترحالها واجعلها في أمانك وحرزك المتين دائمًا`,
      `وقِ ${name} عثرات الطريق ومفاجآت السوء وقرّب إليها كل من يحب لها الخير`,
      `اجعل سترَك وعافيتَك وحمايتَك ظلًا يرافق ${name} في كل لحظةٍ من حياتها`,
      `سلّم ${name} من كل مكروهٍ ظاهرٍ أو باطن واكتب لها السلامة في كل خطوة`,
    ],
    'راحة البال': [
      `أنزل السكينة والطمأنينة على قلب ${name} وأرح بالها مما يشغل فكرها`,
      `اجعل في نفس ${name} هدوءًا عميقًا واطمئنانًا لا يزول مهما تتابعت الأيام`,
      `ارزق ${name} نومًا هانئًا مطمئنًا واستيقاظًا على نورٍ ونشاطٍ ورضا`,
      `خفّف عن ${name} كل ثقلٍ في صدرها واملأ روحها سكينةً وراحةً ويقينًا`,
      `اجعل قلب ${name} صافيًا مطمئنًا بذكرك لا يتعكر بقلقٍ أو خوفٍ من الغد`,
      `هَوِّن على ${name} كل أمرٍ تراه صعبًا واربط على قلبها بلطفك الخفي`,
      `اصنع لـ${name} سلامًا داخليًا يغمر أيامها ويبقي روحها هادئةً مطمئنة`,
      `امسح على قلب ${name} بيد رحمتك واجعل العافية النفسية زادها في كل يوم`,
      `اشفِ صدر ${name} من كل حيرةٍ أو تردد واختر لها الخير حيث كان ثم رضّها به`,
    ],
    'مباركة ربنا': [
      `بارك لـ${name} في عمرها وشبابها واجعل فجر ديسمبر بداية أعوامٍ كلها خير`,
      `أفض على ${name} من بركات السماء والأرض واجعلها مباركةً أينما حلّت`,
      `اجعل نور طاعتك ورضاك يشعّ في وجه ${name} وبارك لها في رزقها وأهلها`,
      `اكتب لـ${name} في كل عامٍ جديدٍ من عمرها زيادةً في الخير والبركة والقرب منك`,
      `وسّع على ${name} في رزقها وعافيتها وبارك لها في كل نعمةٍ أنعمت بها عليها`,
      `اجعل ${name} من عبادك الصالحين المحبوبين الذين تنادي الملائكة بحبهم`,
      `ارزق ${name} حبك وحب من يحبك وحب كل عملٍ يقربها إلى رضاك وجنتك`,
      `بارك في خطوات ${name} ومساعيها واجعل البركة حليفة بيتها وحياتها كلها`,
      `أدم على ${name} فضلك ونعمك واحفظ عليها ما تحب وزدها من خزائن جودك`,
    ],
    'أذكار الصباح والمساء': [
      `بارك لـ${name} في صباحها ومسائها واكتب لها في كل نَفَسٍ ذكرًا وشكرًا وحسن عبادة`,
      `اجعل ${name} ممن يبدؤون يومهم بذكرك ويختمونه بحمدك في حفظٍ ورعاية`,
      `أعذ ${name} بكلماتك التامات من شر ما خلقت واجعل يومها كله نورًا وبركة`,
      `ارضَ عن ${name} واغفر لها ذنبها وتقبّل دعاءها واجمعنا بها في أعلى الجنان`,
      `ألهم ${name} دوام ذكرك وشكرك وحسن عبادتك في السرّ والعلن`,
      `اجعل القرآن العظيم ربيع قلب ${name} ونور صدرها وجلاء حزنها وذهاب همّها`,
      `اهدِ قلب ${name} إلى صراطك المستقيم وثبّتها على ما تحب وترضى`,
      `املأ لسان ${name} بالتسبيح والتحميد والاستغفار واجعلها في معيتك دائمًا`,
      `اجعل ليل ${name} سترًا وراحةً ونهارها نورًا وتوفيقًا وفتحًا من عندك`,
    ],
  };
}

function buildSignatureDuas(name: string, senderName: string): DuaEntry[] {
  return [
    {
      id: 'sig-1',
      category: 'مباركة ربنا',
      isSignature: true,
      text: `اللهم إني أسألك من كل قلبٍ صادقٍ أن تحفظ ${name} الجميلة، وتبارك لها في عمرها، وتجعل ابتسامتها لا تغيب عن وجهها ما بقيت الحياة.`,
    },
    {
      id: 'sig-2',
      category: 'سعادة القلب',
      isSignature: true,
      text: `يا ربّ إنك تعلم مكانة ${name} وما أحبه لها من الخير؛ فاسعد قلبها أضعاف ما تتمنى، واجبر خاطرها جبرًا يليق بكرمك يا أكرم الأكرمين.`,
    },
    {
      id: 'sig-3',
      category: 'توفيق واجتهاد',
      isSignature: true,
      text: `اللهم وفّق ${name} الشطورة في كل درسٍ وامتحان، ويسّر لها كل عسير، وفرح قلبها بنتائج ترفع رأسها وتملأ أيامها فخرًا وبهجة.`,
    },
    {
      id: 'sig-4',
      category: 'حفظ ورعاية',
      isSignature: true,
      text: `اللهم إني أستودعك ${name}؛ عافيتها، وقلبها، وأحلامها، وضحكتها، وطريقها في كل يوم، فاحفظها يا من لا تضيع عنده الودائع.`,
    },
    {
      id: 'sig-5',
      category: 'راحة البال',
      isSignature: true,
      text: `يا رب لا تجعل لـ${name} همًا إلا فرّجته، ولا ضيقًا إلا وسّعته، ولا تعبًا إلا بدّلته راحةً وطمأنينةً تسكن روحها.`,
    },
    {
      id: 'sig-6',
      category: 'مباركة ربنا',
      isSignature: true,
      text: `اللهم كما أنرتَ فجر الخامس عشر من ديسمبر بميلاد ${name}، أنر دربها بنورك، واكتب لها في كل سنةٍ مقبلةٍ مباركةً من عندك لا تنقطع.`,
    },
    {
      id: 'sig-7',
      category: 'أذكار الصباح والمساء',
      isSignature: true,
      text: `اللهم اجعل ${name} من الذاكرات الله كثيرًا، واجعل كل تسبيحةٍ وتحميدةٍ واستغفارٍ تردده حجابًا لها من الهمّ ومفتاحًا لكل خير.`,
    },
    {
      id: 'sig-8',
      category: 'سعادة القلب',
      isSignature: true,
      text: `يا ودود يا كريم، ارزق ${name} أيامًا لطيفةً تشبه رقة قلبها، وناسًا صادقين يصونون ودّها، وفرحًا يدوم في عينيها إلى الأبد.`,
    },
    {
      id: 'sig-9',
      category: 'توفيق واجتهاد',
      isSignature: true,
      text: `اللهم إن لـ${name} أحلامًا جميلةً تسعى إليها، فكن معها خطوةً بخطوة، وبارك في جهدها، وقرّب لها البعيد ويسّر لها الصعب.`,
    },
    {
      id: 'sig-10',
      category: 'حفظ ورعاية',
      isSignature: true,
      text: `اللهم احرس ${name} من أعين الخلق وتقلبات الزمان، واكتب لها السلامة في دينها ودنياها، ومتّعها بالعافية أبدًا ما أبقيتها.`,
    },
    {
      id: 'sig-11',
      category: 'راحة البال',
      isSignature: true,
      text: `يا ربّ إن ضاقت الدنيا يومًا على قلب ${name} فاشرح لها صدرها، وألهمها الصبر والرضا، وبشّرها بلطفك القريب.`,
    },
    {
      id: 'sig-12',
      category: 'مباركة ربنا',
      isSignature: true,
      text: `اللهم بارك لـ${name} في كل لحظةٍ من حياتها، واجعل هذه الدعوات من ${senderName} خالصةً لوجهك مستجابةً لها في الدنيا والآخرة.`,
    },
    {
      id: 'sig-13',
      category: 'سعادة القلب',
      isSignature: true,
      text: `اللهم اجعل قلب ${name} كحديقةٍ لا تذبل ورودها، تسقيها رحمتك وتظلّلها عنايتك وتفوح منها السعادة في كل حين.`,
    },
    {
      id: 'sig-14',
      category: 'توفيق واجتهاد',
      isSignature: true,
      text: `يا رب اجعل لـ${name} نورًا في عقلها، وحضورًا في ذهنها، وبركةً في وقتها، وتفوقًا يبهر كل من حولها.`,
    },
    {
      id: 'sig-15',
      category: 'أذكار الصباح والمساء',
      isSignature: true,
      text: `اللهم ما أصبح أو أمسى بـ${name} من نعمةٍ فمنك وحدك لا شريك لك، فلك الحمد ولك الشكر حتى ترضى وبعد الرضا.`,
    },
    {
      id: 'sig-16',
      category: 'حفظ ورعاية',
      isSignature: true,
      text: `اللهم اجعل ${name} في كنفك وحمايتك، واكفها شرّ ما أهمّها وما لم يهمّها، واصرف عنها كل عينٍ حاسدةٍ ونفسٍ كارهة.`,
    },
    {
      id: 'sig-17',
      category: 'راحة البال',
      isSignature: true,
      text: `اللهم ارزق ${name} راحةً في القلب وبردًا في الصدر وسكينةً تملأ ليلها ونهارها وطمأنينةً لا تفارقها.`,
    },
    {
      id: 'sig-18',
      category: 'مباركة ربنا',
      isSignature: true,
      text: `يا ربّ افتح لـ${name} أبواب رحمتك وخزائن جودك، وارزقها من حيث لا تحتسب، واجمع لها خير الدارين.`,
    },
    {
      id: 'sig-19',
      category: 'سعادة القلب',
      isSignature: true,
      text: `اللهم اكتب لـ${name} أقدارًا جميلةً تفرح قلبها وتدهش روحها، واجعل الحظ السعيد رفيقًا لها في كل خطوة.`,
    },
    {
      id: 'sig-20',
      category: 'توفيق واجتهاد',
      isSignature: true,
      text: `اللهم أعن ${name} على كل هدفٍ نبيلٍ تضعه أمامها، وامنحها القوة والعزيمة والإصرار لتصل إلى قمم النجاح.`,
    },
    {
      id: 'sig-21',
      category: 'أذكار الصباح والمساء',
      isSignature: true,
      text: `اللهم اجعل لـ${name} من كل همٍّ فرجًا، ومن كل ضيقٍ مخرجًا، ومن كل بلاءٍ عافيةً، وأكثر على لسانها ذكرك وشكرك.`,
    },
    {
      id: 'sig-22',
      category: 'حفظ ورعاية',
      isSignature: true,
      text: `يا رب كما حفظت يونس في بطن الحوت وإبراهيم من النار، احفظ ${name} من كل أذى وسوء واجعل حولها حصنًا من نور.`,
    },
    {
      id: 'sig-23',
      category: 'راحة البال',
      isSignature: true,
      text: `اللهم اشفِ قلب ${name} من أي تعبٍ كتمانه، واسقِ روحها بركةَ الرضا واليقين بأن القادم من عندك أجمل بكثير.`,
    },
    {
      id: 'sig-24',
      category: 'مباركة ربنا',
      isSignature: true,
      text: `اللهم ارزق ${name} رضاك الذي لا سخط بعده، وجنتك التي فيها ما لا عينٌ رأت ولا أذنٌ سمعت ولا خطر على قلب بشر.`,
    },
  ];
}

function buildThousandsOfDuas(name: string, senderName: string): DuaEntry[] {
  const signatureDuas = buildSignatureDuas(name, senderName);
  const petitionsMap = buildPetitionsByCategory(name);
  const generated: DuaEntry[] = [];

  // Interleave (closing -> opening -> petition -> category) so adjacent cards feel varied and fresh
  for (let cIdx = 0; cIdx < CLOSINGS.length; cIdx += 1) {
    for (let oIdx = 0; oIdx < OPENINGS.length; oIdx += 1) {
      for (let pIdx = 0; pIdx < 9; pIdx += 1) {
        for (let catIdx = 0; catIdx < DUA_CATEGORIES.length; catIdx += 1) {
          const category = DUA_CATEGORIES[catIdx];
          const petition = petitionsMap[category][pIdx];
          const opening = OPENINGS[oIdx];
          const closing = CLOSINGS[cIdx];
          generated.push({
            id: `gen-${catIdx}-${oIdx}-${pIdx}-${cIdx}`,
            category,
            text: `${opening}، ${petition}، ${closing}.`,
          });
        }
      }
    }
  }

  // 24 signature + 1,620 generated = 1,644 unique heartfelt prayers
  return [...signatureDuas, ...generated];
}

function loadStoredState(): DuasTasbeehStorage {
  const defaults: DuasTasbeehStorage = {
    counts: {
      tasbeeh: 0,
      tahmid: 0,
      istighfar: 0,
      takbir: 0,
      tahlil: 0,
      salawat: 0,
      custom: 0,
    },
    activeDhikr: 'tasbeeh',
    roundCount: 0,
    roundTarget: 33,
    customPhrase: 'سبحان الله وبحمده، سبحان الله العظيم',
    soundEnabled: true,
    ameenCount: 0,
    favoriteIds: ['sig-1', 'sig-2', 'sig-3'],
    customDuas: [],
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<DuasTasbeehStorage>;
    return {
      ...defaults,
      ...parsed,
      counts: {
        ...defaults.counts,
        ...(parsed.counts ?? {}),
      },
      favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds : defaults.favoriteIds,
      customDuas: Array.isArray(parsed.customDuas) ? parsed.customDuas : defaults.customDuas,
    };
  } catch {
    return defaults;
  }
}

export function DuasAndTasbeehSection({ profile }: DuasAndTasbeehSectionProps) {
  const recipientName = profile.recipientName || 'ميمي';
  const senderName = profile.senderName || 'عبد الرحمن';

  const [state, setState] = useState<DuasTasbeehStorage>(() => loadStoredState());
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [ameenPulse, setAmeenPulse] = useState(false);
  const [tapPulse, setTapPulse] = useState(false);
  const [roundCompletedFlash, setRoundCompletedFlash] = useState(false);

  const [selectedTab, setSelectedTab] = useState<FilterTab>('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(18);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [showAddDuaForm, setShowAddDuaForm] = useState(false);
  const [newDuaText, setNewDuaText] = useState('');
  const [newDuaCategory, setNewDuaCategory] = useState<DuaCategory>('سعادة القلب');

  const [editingCustomDhikr, setEditingCustomDhikr] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const allDuas = useMemo(() => {
    const base = buildThousandsOfDuas(recipientName, senderName);
    const customMapped: DuaEntry[] = state.customDuas.map((item) => ({
      ...item,
      isCustom: true,
    }));
    return [...customMapped, ...base];
  }, [recipientName, senderName, state.customDuas]);

  const spotlightDua = allDuas[spotlightIndex % allDuas.length];

  const filteredDuas = useMemo(() => {
    const q = searchQuery.trim();
    return allDuas.filter((dua) => {
      if (selectedTab === 'المفضلة' && !state.favoriteIds.includes(dua.id)) return false;
      if (selectedTab === 'أدعيتنا الخاصة' && !dua.isCustom) return false;
      if (
        selectedTab !== 'الكل' &&
        selectedTab !== 'المفضلة' &&
        selectedTab !== 'أدعيتنا الخاصة' &&
        dua.category !== selectedTab
      ) {
        return false;
      }
      if (q && !dua.text.includes(q) && !dua.category.includes(q)) return false;
      return true;
    });
  }, [allDuas, selectedTab, searchQuery, state.favoriteIds]);

  const displayedDuas = useMemo(
    () => filteredDuas.slice(0, visibleCount),
    [filteredDuas, visibleCount]
  );

  const activeDhikrMeta = useMemo(
    () => DHIKR_LIST.find((d) => d.id === state.activeDhikr) ?? DHIKR_LIST[0],
    [state.activeDhikr]
  );

  const totalDhikrAllTime = useMemo(
    () => Object.values(state.counts).reduce((sum, n) => sum + n, 0),
    [state.counts]
  );

  const playClickTone = (isTargetComplete: boolean) => {
    if (!state.soundEnabled) return;
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const now = ctx.currentTime;

      if (isTargetComplete) {
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          gain.gain.setValueAtTime(0.001, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.08 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.38);
        });
      } else {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.055);
      }
    } catch {
      // Audio playback blocked or unavailable
    }
  };

  const handleTapTasbeeh = () => {
    const target = state.roundTarget;
    const nextRoundRaw = state.roundCount + 1;
    const reachedTarget = target > 0 && nextRoundRaw >= target;

    playClickTone(reachedTarget);
    setTapPulse(true);
    setTimeout(() => setTapPulse(false), 160);

    if (reachedTarget) {
      setRoundCompletedFlash(true);
      setTimeout(() => setRoundCompletedFlash(false), 1300);
    }

    setState((prev) => ({
      ...prev,
      counts: {
        ...prev.counts,
        [prev.activeDhikr]: prev.counts[prev.activeDhikr] + 1,
      },
      roundCount: target > 0 && prev.roundCount + 1 > target ? 1 : prev.roundCount + 1,
    }));
  };

  const handleUndoTasbeeh = () => {
    setState((prev) => {
      const currentTotal = prev.counts[prev.activeDhikr];
      if (currentTotal <= 0 && prev.roundCount <= 0) return prev;
      return {
        ...prev,
        counts: {
          ...prev.counts,
          [prev.activeDhikr]: Math.max(0, currentTotal - 1),
        },
        roundCount: Math.max(0, prev.roundCount - 1),
      };
    });
  };

  const handleResetRound = () => {
    setState((prev) => ({
      ...prev,
      roundCount: 0,
    }));
  };

  const handleSwitchDhikr = (dhikrId: DhikrId) => {
    setState((prev) => ({
      ...prev,
      activeDhikr: dhikrId,
      roundCount: 0,
    }));
  };

  const handleSayAmeen = () => {
    setAmeenPulse(true);
    setTimeout(() => setAmeenPulse(false), 450);
    setState((prev) => ({
      ...prev,
      ameenCount: prev.ameenCount + 1,
    }));
  };

  const handleNextRandomDua = () => {
    const nextIdx = Math.floor(Math.random() * allDuas.length);
    setSpotlightIndex(nextIdx);
  };

  const handleToggleFavorite = (id: string) => {
    setState((prev) => {
      const exists = prev.favoriteIds.includes(id);
      return {
        ...prev,
        favoriteIds: exists
          ? prev.favoriteIds.filter((fid) => fid !== id)
          : [id, ...prev.favoriteIds],
      };
    });
  };

  const handleCopyDua = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleAddCustomDua = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newDuaText.trim();
    if (!trimmed) return;
    const created: CustomDuaStored = {
      id: `custom-${Date.now()}`,
      category: newDuaCategory,
      text: trimmed,
    };
    setState((prev) => ({
      ...prev,
      customDuas: [created, ...prev.customDuas],
      favoriteIds: [created.id, ...prev.favoriteIds],
    }));
    setNewDuaText('');
    setShowAddDuaForm(false);
    setSpotlightIndex(0);
  };

  const progressRatio =
    state.roundTarget > 0 ? Math.min(1, state.roundCount / state.roundTarget) : (state.roundCount % 33) / 33;
  const circleRadius = 72;
  const circumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  return (
    <section
      aria-labelledby="duas-section-title"
      className="mx-auto max-w-[1200px] px-4 pt-8 pb-16 sm:px-6 sm:pt-12"
    >
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-[#4A3843] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-[#EDA9BE]">
            دعواتٌ صادقة من قلب {senderName} إلى {recipientName} · ومكانها الطاهر للذكر
          </p>
          <h1
            id="duas-section-title"
            className="mt-1.5 font-display text-3xl font-bold text-[#FAF3F5] sm:text-4xl"
          >
            آلاف الأدعية لميمي والتسبيح
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#CBBAC2]">
            أكثر من <span className="font-bold text-[#EDD194] tabular-nums">{allDuas.length.toLocaleString('ar-EG')}</span> دعوةٍ قلبيةٍ مكتوبةٍ لكِ يا{' '}
            {recipientName}، مع مسبحةٍ إلكترونية تحفظ تسبيحكِ وحمدكِ واستغفاركِ في كل وقت.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          <div className="rounded-xl border border-[#4E3B47] bg-[#34262F] px-3.5 py-2 text-xs">
            <span className="text-[#CBBAC2]">قولكِ آمين: </span>
            <span className="font-bold text-[#EDA9BE] tabular-nums">
              {state.ameenCount.toLocaleString('ar-EG')}
            </span>
          </div>
          <div className="rounded-xl border border-[#4E3B47] bg-[#34262F] px-3.5 py-2 text-xs">
            <span className="text-[#CBBAC2]">مجموع أذكاركِ: </span>
            <span className="font-bold text-[#EDD194] tabular-nums">
              {totalDhikrAllTime.toLocaleString('ar-EG')}
            </span>
          </div>
        </div>
      </div>

      {/* Dual Showcase: Featured Heartfelt Prayer + Digital Tasbeeh */}
      <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left/Start: Spotlight Dua Card (7 cols) */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#614957] bg-gradient-to-br from-[#3B2A35] via-[#34262F] to-[#2B2027] p-6 shadow-xl sm:p-8 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#EDD194]">
                <BookHeart className="h-4 w-4 text-[#EDA9BE]" aria-hidden="true" />
                <span>دعوة قلبية لكِ الآن يا {recipientName}</span>
              </div>
              <span className="text-xs font-medium text-[#CBBAC2]">{spotlightDua.category}</span>
            </div>

            <blockquote className="mt-5 font-display text-xl leading-relaxed font-semibold text-[#FAF3F5] sm:text-2xl sm:leading-relaxed">
              «{spotlightDua.text}»
            </blockquote>

            <p className="mt-3 text-xs text-[#EDA9BE]">
              من دعاء {senderName} لكِ في كل صباحٍ ومساء
            </p>
          </div>

          <div className="mt-7 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSayAmeen}
                className={`inline-flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#EDD194] px-5 py-2.5 text-sm font-bold text-[#2B2027] transition-all hover:bg-[#F5DFA9] sm:flex-none ${
                  ameenPulse ? 'scale-105 ring-2 ring-[#EDA9BE]' : ''
                }`}
              >
                <Heart className="h-4 w-4 fill-[#2B2027]" aria-hidden="true" />
                <span>آمين يا رب ({state.ameenCount.toLocaleString('ar-EG')})</span>
              </button>

              <button
                type="button"
                onClick={handleNextRandomDua}
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-2xl border border-[#614957] bg-[#2B2027] px-4 py-2.5 text-sm font-medium text-[#FAF3F5] transition-colors hover:border-[#EDA9BE] hover:text-[#EDA9BE]"
              >
                <Sparkles className="h-4 w-4 text-[#EDD194]" aria-hidden="true" />
                <span>دعوة أخرى لـ{recipientName}</span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleFavorite(spotlightDua.id)}
                aria-label="حفظ في المفضلة"
                className={`inline-flex min-h-[46px] min-w-[46px] cursor-pointer items-center justify-center rounded-2xl border transition-colors ${
                  state.favoriteIds.includes(spotlightDua.id)
                    ? 'border-[#EDA9BE] bg-[#EDA9BE]/20 text-[#EDA9BE]'
                    : 'border-[#614957] bg-[#2B2027] text-[#CBBAC2] hover:text-[#FAF3F5]'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${
                    state.favoriteIds.includes(spotlightDua.id) ? 'fill-[#EDA9BE]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => handleCopyDua(spotlightDua.id, spotlightDua.text)}
                aria-label="نسخ الدعاء"
                className="inline-flex min-h-[46px] min-w-[46px] cursor-pointer items-center justify-center rounded-2xl border border-[#614957] bg-[#2B2027] text-[#CBBAC2] transition-colors hover:border-[#EDD194] hover:text-[#EDD194]"
              >
                {copiedId === spotlightDua.id ? (
                  <Check className="h-4 w-4 text-[#EDD194]" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="border-t border-[#4A3843] pt-4">
              {!showAddDuaForm ? (
                <button
                  type="button"
                  onClick={() => setShowAddDuaForm(true)}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-bold text-[#EDA9BE] hover:text-[#EDD194]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>أضف دعوةً خاصةً لـ{recipientName} من قلبك</span>
                </button>
              ) : (
                <form onSubmit={handleAddCustomDua} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="custom-dua-input" className="text-xs font-bold text-[#EDD194]">
                      اكتب دعوةً جديدةً تضاف إلى موسوعة {recipientName}:
                    </label>
                    <select
                      value={newDuaCategory}
                      onChange={(e) => setNewDuaCategory(e.target.value as DuaCategory)}
                      aria-label="تصنيف الدعاء"
                      className="rounded-lg border border-[#614957] bg-[#2B2027] px-2.5 py-1.5 text-xs text-[#FAF3F5]"
                    >
                      {DUA_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    id="custom-dua-input"
                    rows={2}
                    value={newDuaText}
                    onChange={(e) => setNewDuaText(e.target.value)}
                    placeholder={`مثال: اللهم احفظ ${recipientName} وبارك لي في ابتسامتها وقلوبنا...`}
                    className="w-full rounded-xl border border-[#614957] bg-[#2B2027] p-3 text-sm text-[#FAF3F5] placeholder:text-[#8E7785] focus:border-[#EDA9BE] focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="min-h-[44px] cursor-pointer rounded-xl bg-[#EDA9BE] px-4 py-2 text-xs font-bold text-[#2B2027] hover:bg-[#F5BFD0]"
                    >
                      حفظ الدعاء
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddDuaForm(false)}
                      className="min-h-[44px] cursor-pointer rounded-xl border border-[#614957] px-4 py-2 text-xs text-[#CBBAC2] hover:text-[#FAF3F5]"
                    >
                      إلغاء
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Right/End: Digital Tasbeeh & Dhikr Counter (5 cols) */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#614957] bg-[#34262F] p-5 shadow-xl sm:p-6 lg:col-span-5">
          {/* Top controls */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#FAF3F5]">
                مسبحة {recipientName} للتسبيح والذكر
              </h2>
              <p className="text-xs text-[#CBBAC2]">{activeDhikrMeta.virtue}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
              }
              aria-label={state.soundEnabled ? 'كتم صوت المسبحة' : 'تشغيل صوت المسبحة'}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-[#4E3B47] bg-[#2B2027] text-[#EDD194] hover:border-[#EDA9BE]"
            >
              {state.soundEnabled ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#CBBAC2]" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Dhikr selector */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {DHIKR_LIST.map((dhikr) => {
              const isSelected = state.activeDhikr === dhikr.id;
              return (
                <button
                  key={dhikr.id}
                  type="button"
                  onClick={() => handleSwitchDhikr(dhikr.id)}
                  className={`min-h-[38px] cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-[#EDD194] bg-[#EDD194]/15 font-bold text-[#EDD194]'
                      : 'border-[#4E3B47] bg-[#2B2027] text-[#CBBAC2] hover:border-[#EDA9BE] hover:text-[#FAF3F5]'
                  }`}
                >
                  {dhikr.shortLabel}{' '}
                  <span className="opacity-75 tabular-nums">
                    ({state.counts[dhikr.id].toLocaleString('ar-EG')})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Dhikr phrase or custom input */}
          <div className="mt-4 text-center">
            {state.activeDhikr === 'custom' && editingCustomDhikr ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={state.customPhrase}
                  onChange={(e) =>
                    setState((prev) => ({ ...prev, customPhrase: e.target.value }))
                  }
                  className="flex-1 rounded-xl border border-[#614957] bg-[#2B2027] px-3 py-2 text-center text-sm text-[#FAF3F5] focus:border-[#EDA9BE] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setEditingCustomDhikr(false)}
                  className="min-h-[40px] cursor-pointer rounded-xl bg-[#EDD194] px-3 text-xs font-bold text-[#2B2027]"
                >
                  تم
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <p className="font-display text-lg font-bold text-[#EDA9BE]">
                  {state.activeDhikr === 'custom'
                    ? state.customPhrase || activeDhikrMeta.phrase
                    : activeDhikrMeta.phrase}
                </p>
                {state.activeDhikr === 'custom' && (
                  <button
                    type="button"
                    onClick={() => setEditingCustomDhikr(true)}
                    className="cursor-pointer text-[11px] text-[#CBBAC2] underline hover:text-[#EDD194]"
                  >
                    تعديل
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Interactive Bead Ring Counter */}
          <div className="my-4 flex flex-col items-center">
            <button
              type="button"
              onClick={handleTapTasbeeh}
              aria-label={`عدّاد ${activeDhikrMeta.phrase}`}
              className={`group relative flex h-44 w-44 cursor-pointer items-center justify-center rounded-full bg-[#2B2027] shadow-inner transition-transform duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EDD194] ${
                tapPulse ? 'scale-95' : 'hover:scale-[1.02]'
              }`}
            >
              <svg
                className="absolute inset-0 h-full w-full -rotate-90"
                viewBox="0 0 164 164"
                aria-hidden="true"
              >
                <circle
                  cx="82"
                  cy="82"
                  r={circleRadius}
                  fill="none"
                  stroke="#4A3843"
                  strokeWidth="8"
                />
                <circle
                  cx="82"
                  cy="82"
                  r={circleRadius}
                  fill="none"
                  stroke={roundCompletedFlash ? '#EDA9BE' : '#EDD194'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-200"
                />
              </svg>

              <div className="relative z-10 text-center">
                <span className="block font-display text-4xl font-bold text-[#FAF3F5] tabular-nums">
                  {state.roundCount.toLocaleString('ar-EG')}
                </span>
                <span className="mt-1 block text-xs text-[#CBBAC2] tabular-nums">
                  {state.roundTarget > 0
                    ? `من ${state.roundTarget.toLocaleString('ar-EG')}`
                    : 'عدّ مفتوح'}
                </span>
                <span className="mt-1.5 inline-block text-[11px] font-bold text-[#EDA9BE]">
                  اضغطي للعدّ
                </span>
              </div>
            </button>

            {roundCompletedFlash && (
              <p className="mt-2 text-xs font-bold text-[#EDD194]">
                تقبّل الله منكِ يا {recipientName}! اكتمل الشوط بنجاح
              </p>
            )}
          </div>

          {/* Target & Undo/Reset Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#4A3843] pt-3">
            <div className="flex items-center gap-1.5">
              {([33, 99, 100, 0] as const).map((target) => (
                <button
                  key={target}
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, roundTarget: target }))}
                  className={`min-h-[36px] cursor-pointer rounded-lg border px-2.5 text-xs font-bold tabular-nums transition-colors ${
                    state.roundTarget === target
                      ? 'border-[#EDA9BE] bg-[#EDA9BE]/20 text-[#EDA9BE]'
                      : 'border-[#4E3B47] bg-[#2B2027] text-[#CBBAC2] hover:text-[#FAF3F5]'
                  }`}
                >
                  {target === 0 ? 'مفتوح' : target.toLocaleString('ar-EG')}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleUndoTasbeeh}
                aria-label="تراجع خطوة"
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-[#4E3B47] bg-[#2B2027] px-2.5 text-xs text-[#CBBAC2] hover:text-[#FAF3F5]"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>تراجع</span>
              </button>
              <button
                type="button"
                onClick={handleResetRound}
                aria-label="تصفير الشوط الحالي"
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-[#4E3B47] bg-[#2B2027] px-2.5 text-xs text-[#CBBAC2] hover:text-[#EDA9BE]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>شوط جديد</span>
              </button>
            </div>
          </div>

          {/* Dedicated Breakdown Strip: التسبيح / الحمد / الاستغفار / التكبير */}
          <div className="mt-4 grid grid-cols-4 gap-2 rounded-2xl border border-[#4E3B47] bg-[#2B2027] p-2.5 text-center">
            <div>
              <p className="text-[11px] text-[#CBBAC2]">التسبيح</p>
              <p className="mt-0.5 font-display text-sm font-bold text-[#FAF3F5] tabular-nums">
                {state.counts.tasbeeh.toLocaleString('ar-EG')}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#CBBAC2]">الحمد</p>
              <p className="mt-0.5 font-display text-sm font-bold text-[#EDD194] tabular-nums">
                {state.counts.tahmid.toLocaleString('ar-EG')}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#CBBAC2]">الاستغفار</p>
              <p className="mt-0.5 font-display text-sm font-bold text-[#EDA9BE] tabular-nums">
                {state.counts.istighfar.toLocaleString('ar-EG')}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#CBBAC2]">التكبير</p>
              <p className="mt-0.5 font-display text-sm font-bold text-[#FAF3F5] tabular-nums">
                {state.counts.takbir.toLocaleString('ar-EG')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Encyclopedia of 1,600+ Duas */}
      <div className="space-y-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#FAF3F5]">
              موسوعة أدعية {recipientName} ({filteredDuas.length.toLocaleString('ar-EG')} دعوة)
            </h2>
            <p className="mt-1 text-xs text-[#CBBAC2]">
              ابحثي أو اختاري الباب الذي تشتاق إليه روحكِ، واحفظي الأدعية الأقرب لقلبكِ
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#CBBAC2]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(18);
              }}
              placeholder="ابحثي في الأدعية (فرح، دراسة، حفظ...)"
              className="min-h-[44px] w-full rounded-xl border border-[#4E3B47] bg-[#34262F] py-2 pr-10 pl-3 text-sm text-[#FAF3F5] placeholder:text-[#8E7785] focus:border-[#EDA9BE] focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              'الكل',
              ...DUA_CATEGORIES,
              'المفضلة',
              ...(state.customDuas.length > 0 ? (['أدعيتنا الخاصة'] as const) : []),
            ] as FilterTab[]
          ).map((tab) => {
            const isActive = selectedTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setSelectedTab(tab);
                  setVisibleCount(18);
                }}
                className={`min-h-[40px] cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-[#EDD194] bg-[#EDD194] font-bold text-[#2B2027]'
                    : 'border-[#4E3B47] bg-[#34262F] text-[#CBBAC2] hover:border-[#EDA9BE] hover:text-[#FAF3F5]'
                }`}
              >
                {tab}
                {tab === 'المفضلة' ? ` (${state.favoriteIds.length.toLocaleString('ar-EG')})` : ''}
              </button>
            );
          })}
        </div>

        {/* Grid of Duas */}
        {displayedDuas.length === 0 ? (
          <div className="rounded-2xl border border-[#4E3B47] bg-[#34262F] p-10 text-center">
            <p className="text-sm text-[#CBBAC2]">
              لا توجد أدعية مطابقة لبحثكِ حاليًا، جربي كلمة أخرى أو اختاري «الكل».
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {displayedDuas.map((dua) => {
              const isFav = state.favoriteIds.includes(dua.id);
              const isCopied = copiedId === dua.id;
              return (
                <article
                  key={dua.id}
                  className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                    dua.isSignature || dua.isCustom
                      ? 'border-[#614957] bg-[#3A2B34]'
                      : 'border-[#4A3843] bg-[#34262F] hover:border-[#614957]'
                  }`}
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#EDA9BE]">
                        {dua.isCustom ? 'دعوة خاصة لكِ' : dua.category}
                      </span>
                      {dua.isSignature && (
                        <span className="text-[11px] font-semibold text-[#EDD194]">
                          من قلب {senderName}
                        </span>
                      )}
                    </div>
                    <p className="text-sm leading-relaxed text-[#FAF3F5]">{dua.text}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#4A3843]/70 pt-3">
                    <button
                      type="button"
                      onClick={handleSayAmeen}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-bold text-[#EDD194] hover:bg-[#EDD194]/10"
                    >
                      <span>آمين</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(dua.id)}
                        aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                        className={`inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg transition-colors ${
                          isFav ? 'text-[#EDA9BE]' : 'text-[#CBBAC2] hover:text-[#FAF3F5]'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isFav ? 'fill-[#EDA9BE]' : ''}`} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyDua(dua.id, dua.text)}
                        aria-label="نسخ الدعاء"
                        className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg text-[#CBBAC2] hover:text-[#EDD194]"
                      >
                        {isCopied ? (
                          <Check className="h-4 w-4 text-[#EDD194]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Load more pagination */}
        {visibleCount < filteredDuas.length && (
          <div className="pt-4 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 24)}
              className="min-h-[46px] cursor-pointer rounded-2xl border border-[#614957] bg-[#34262F] px-6 py-2.5 text-sm font-bold text-[#EDD194] transition-colors hover:border-[#EDD194] hover:bg-[#3F2E38]"
            >
              عرض المزيد من الأدعية (المتبقي{' '}
              {(filteredDuas.length - visibleCount).toLocaleString('ar-EG')} دعوة)
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
