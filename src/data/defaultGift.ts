import { GiftData } from '../types';

export const HERO_IMAGE_PATH = '/src/assets/images/cute_hero_december_dawn_1797189847448.jpg';

export const DEFAULT_GIFT_DATA: GiftData = {
  profile: {
    recipientName: 'ميمي',
    senderName: 'عبد الرحمن',
    senderAvatarUrl: '/assets/aistudio/1797258667772_589e89cc.jpg',
    appTitle: 'فجر ديسمبر (مباركة ربنا)',
    heroKicker: 'إهداء من عبد الرحمن إلى أحلى بنوته وشطورتي ميمي',
    dedicationMessage:
      'صممتُ لكِ هذا الركن الدافئ يا أحلى بنوته وشطورتي ميمي لأن وجودكِ يشبه فجر ديسمبر الهادئ: بداية لطيفة، دعوة صادقة، وفرحة قلب لا تُنسى. هنا نجمع ذكرياتنا الحلوة، دعواتي لكِ، وأجمل أمنياتنا.',
    friendshipStartDate: '2022-12-01',
    birthDate: '2010-12-15',
    nextOccasionTitle: 'عيد ميلاد ميمي (١٥ ديسمبر)',
    nextOccasionDate: '2026-12-15',
  },
  introPhotos: [
    {
      number: '3',
      caption: 'أحلى بنوته وشطورتي ميمي — ابتسامتكِ تصنع أجمل أيام السنة',
      imageUrl: '/assets/aistudio/file_0000000084f482109034a883e377d7db_978dcd35.png',
    },
    {
      number: '2',
      caption: 'مباركة ربنا في كل خطوة تخطينها وكل فجر جديد',
      imageUrl: '/assets/aistudio/file_000000003e44821099130e9c1efc1b5e_63732641.png',
    },
    {
      number: '1',
      caption: 'كل عام وقلبكِ بخير وطمأنينة · إهداء من عبد الرحمن',
      imageUrl: '/assets/aistudio/1797199274858_aa8d963d.jpg',
    },
  ],
  memories: [
    {
      id: 'mem-1',
      title: 'تشرب الكاكاو الساخن مع الماكرون',
      dateLabel: 'في المقهى الدافئ',
      category: 'قهوة وحلوى',
      story:
        'تجلس شطورتي ميمي في مقهى مشمس بابتسامتها الحلوة، تحتضن كوب الكاكاو الدافئ وبجانبها طبق الماكرون الوردي في صباح شتوي هادئ.',
      imageUrl: '/src/assets/images/mimi_cafe_cocoa_1797201818672.jpg',
      isFavorite: true,
    },
    {
      id: 'mem-2',
      title: 'تقرأ كتابها المفضل وتبتسم بلطف',
      dateLabel: 'في ركن القراءة',
      category: 'لحظات دافئة',
      story:
        'مجتهدة العمر ميمي جالسة في ركن الكتب الهادئ بين الأضواء الدافئة، تسند خدها بيدها وتقرأ بتركيز وبريق شغف لا يغيب.',
      imageUrl: '/src/assets/images/mimi_library_books_1797201818385.jpg',
      isFavorite: true,
    },
    {
      id: 'mem-3',
      title: 'تحمل باقة ورد في حديقة ديسمبر',
      dateLabel: 'في الحديقة المشرقة',
      category: 'أيام مميزة',
      story:
        'تقف ميمي بين أزهار ديسمبر تحت أشعة الشمس الذهبية، تحمل باقة ورد ناعمة ملفوفة بالوردي وتبتسم برقة تخطف القلب.',
      imageUrl: '/src/assets/images/mimi_winter_garden_1797201818601.jpg',
      isFavorite: true,
    },
    {
      id: 'mem-4',
      title: 'ترفع علامة النصر على الشرفة',
      dateLabel: 'وقت الغروب والأضواء',
      category: 'ضحكاتنا',
      story:
        'تطلّ شطورتي ميمي من الشرفة وسط الورود والأضواء المضيئة عند المساء، ترفع إصبعين بعلامة لطيفة وضحكة تنير الدنيا.',
      imageUrl: '/src/assets/images/mimi_starry_balcony_1797201819219.jpg',
      isFavorite: true,
    },
    {
      id: 'mem-5',
      title: 'تتأمل باقة الزهور البيضاء',
      dateLabel: 'لحظة رقة وهدوء',
      category: 'أيام مميزة',
      story:
        'لقطة قريبة لميمي وهي تنظر بعينيها الحلوين إلى باقة أزهار بيضاء ناعمة كأنها تحفظ جمال كل بتلة فيها.',
      imageUrl: '/assets/mimi_album/real_bouquet.jpg',
      isFavorite: true,
    },
    {
      id: 'mem-6',
      title: 'تعانق دبدوبها الصغير بحنان',
      dateLabel: 'دفء وبراءة',
      category: 'لحظات دافئة',
      story:
        'تستند أحلى بنوتة بخدها على دبدوبها الدافئ بين الزهور البيضاء في لحظة براءة وهدوء تشبه طيبة قلبها.',
      imageUrl: '/assets/mimi_album/real_hug_teddy.jpg',
      isFavorite: false,
    },
    {
      id: 'mem-7',
      title: 'تقف عند النافذة بجانب الستائر',
      dateLabel: 'نور الصباح',
      category: 'لحظات دافئة',
      story:
        'تطلّ ميمي بهدوء من خلف الستائر البيضاء المضاءة بنور الصباح، بملامح ناعمة وأناقة بسيطة تأسر النظر.',
      imageUrl: '/assets/mimi_album/real_curtains.jpg',
      isFavorite: false,
    },
    {
      id: 'mem-8',
      title: 'تبتسم بعلامة النصر كالأميرات',
      dateLabel: 'لقطة عفوية',
      category: 'ضحكاتنا',
      story:
        'شطورتي الجميلة ترفع يدها بعفوية مع رسمة التاج الصغير فوق رأسها، لأنها فعلاً أميرة فجر ديسمبر.',
      imageUrl: '/assets/mimi_album/real_peace_crown.jpg',
      isFavorite: true,
    },
    {
      id: 'mem-9',
      title: 'نائمة بسلام وهي تحتضن الدبدوب',
      dateLabel: 'أحلام لطيفة',
      category: 'لحظات دافئة',
      story:
        'رسمة حالمة لميمي وقد أغمضت عينيها بابتسامة مطمئنة وهي تعانق الدبدوب اللطيف كأنها تحلم بأجمل الأمنيات.',
      imageUrl: '/assets/mimi_album/ill_sleep_teddy.jpg',
      isFavorite: true,
    },
    {
      id: 'mem-10',
      title: 'تضحك من قلبها بخدود وردية',
      dateLabel: 'أسعد ابتسامة',
      category: 'ضحكاتنا',
      story:
        'أكثر تعبير يذوّب القلب: ميمي تبتسم بسعادة غامرة وقد أغمضت عينيها وأسندت خديها الورديين بيديها الصغيرتين.',
      imageUrl: '/assets/mimi_album/ill_happy_cheeks.jpg',
      isFavorite: true,
    },
    {
      id: 'mem-11',
      title: 'تطلّ بلطف خلف الوسادة الوردية',
      dateLabel: 'شقاوة لطيفة',
      category: 'ضحكاتنا',
      story:
        'تطلّ عينا ميمي اللامعتان مع فيونكة ناعمة في شعرها من خلف وسادة وردية ناعمة في لقطة مليئة بالبراءة واللطف.',
      imageUrl: '/assets/mimi_album/ill_pink_pillow.jpg',
      isFavorite: false,
    },
    {
      id: 'mem-12',
      title: 'تسند خدها بيدها بجانب الأرنوب',
      dateLabel: 'في غرفتها الوردية',
      category: 'أيام مميزة',
      story:
        'تجلس ميمي بهدوء أميراتي في غرفتها الوردية بجانب الأرنوب الأبيض والزهور بنظرة ناعمة وتفاصيل كيوت.',
      imageUrl: '/assets/mimi_album/ill_crown_bunny.jpg',
      isFavorite: true,
    },
  ],
  jarNotes: [
    {
      id: 'jar-1',
      text: 'ربي يبارك لكِ في أيامكِ يا أحلى بنوته وشطورتي ميمي، ويرزقكِ فرحاً يشبه طيبة قلبكِ.',
      tag: 'مباركة ربنا',
      isFavorite: true,
    },
    {
      id: 'jar-2',
      text: 'ضحكتكِ لحالها قادرة تغيّر مزاج اليوم كله وتخليه أخف وأجمل.',
      tag: 'سبب تسعديني فيه',
      isFavorite: true,
    },
    {
      id: 'jar-3',
      text: 'تذكّري دائماً: أنتِ شطورة ومميزة جداً، وتستحقين ألطف الأشياء في هذه الدنيا.',
      tag: 'تذكير من عبد الرحمن',
    },
    {
      id: 'jar-4',
      text: 'لا زلت أبتسم كلما أتذكر سوالفنا الطويلة التي لا تنتهي إلا بضحكة كبيرة.',
      tag: 'ضحكاتنا',
    },
    {
      id: 'jar-5',
      text: 'حفظكِ الله من كل تعب، وكتب لكِ التوفيق والنجاح في كل خطوة تخطينها يا ميمي.',
      tag: 'دعوة من القلب',
      isFavorite: true,
    },
    {
      id: 'jar-6',
      text: 'موعدنا الجاي لازم يكون فيه كيك لذيذ ومشروب بارد وسوالف لساعتين على الأقل!',
      tag: 'خطة لطيفة',
    },
  ],
  letters: [
    {
      id: 'let-1',
      promptTitle: 'افتحيها عندما تحتاجين إلى دفء وابتسامة',
      writtenDate: 'من عبد الرحمن · فجر ديسمبر',
      body: 'عزيزتي وأحلى بنوته وشطورتي ميمي، أردت أن تعرفي أنكِ من أجمل الأرزاق التي بعثها الله إلى حياتي. مهما كانت الأيام مزدحمة، وجودكِ يعني الطمأنينة والضحك الصادق. أسأل الله أن يبارك لكِ في عمركِ ويسعد قلبكِ دائماً.',
      signature: 'عبد الرحمن',
    },
    {
      id: 'let-2',
      promptTitle: 'افتحيها في الصباحات الجميلة',
      writtenDate: 'دعوة صادقة · ٢٠٢٦',
      body: 'مع كل فجر جديد، أدعو لكِ بالخير والبركة والرزق الواسع والراحة التي لا تفارق قلبكِ أبداً. تستحقين كل حب وفرح يا أطيب ميمي في الدنيا.',
      signature: 'عبد الرحمن',
    },
    {
      id: 'let-3',
      promptTitle: 'وعد صغير بيننا',
      writtenDate: 'عهد صداقة · ٢٠٢٦',
      body: 'أن نبقى دائماً السند اللطيف لبعضنا، نشارك أبسط التفاصيل، ونحتفل بأصغر الإنجازات كما لو أنها أكبر أعياد الدنيا.',
      signature: 'أخوكِ وصديقكِ عبد الرحمن',
    },
  ],
  wishes: [
    { id: 'wish-1', title: 'جلسة قهوة وحلويات وردية في يوم مشمس', done: true },
    { id: 'wish-2', title: 'التقاط صور تذكارية لطيفة في نزهة شتوية', done: false },
    { id: 'wish-3', title: 'تبادل هدايا صغيرة مكتوب عليها دعوات جميلة', done: false },
    { id: 'wish-4', title: 'سهرة ضحك ومشاهدة فيلم مفضل مع شوكولاتة دافئة', done: false },
  ],
};
