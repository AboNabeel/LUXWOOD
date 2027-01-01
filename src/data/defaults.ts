import type {
  ProjectItem,
  ServiceItem,
  SiteConfig,
  TestimonialItem,
  VideoItem,
} from '../types/site';

export const PRESET_IMAGES = [
  {
    label: 'مطبخ جوز مدخن مع رخام ترافرتين',
    url: '/src/assets/images/hero_walnut_kitchen_1798824269199.jpg',
  },
  {
    label: 'جزيرة مطبخ بلوط وماربل',
    url: '/src/assets/images/project_kitchen_island_1798824269021.jpg',
  },
  {
    label: 'صالة ومجلس خشب جوز أمريكي',
    url: '/src/assets/images/project_majlis_living_1798824269488.jpg',
  },
  {
    label: 'خزانة ملابس ودريسينج روم',
    url: '/src/assets/images/project_bedroom_wardrobe_1798824270098.jpg',
  },
  {
    label: 'طاولة طعام خشب طبيعي صلب',
    url: '/src/assets/images/project_dining_table_1798824269810.jpg',
  },
  {
    label: 'تفاصيل حرفية من الورشة',
    url: '/src/assets/images/craft_workshop_detail_1798824270541.jpg',
  },
] as const;

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  brandName: 'Abo Nabel',
  tagline: 'للنجارة العربية الفاخرة والموبيليا والمطابخ',
  heroTitle: 'صناعة الخشب الطبيعي بروح عربية معاصرة',
  heroSubtitle:
    'في ورشة أبو نبيل نصمم وننفذ المطابخ العصرية، الموبيليا الفاخرة، وخزائن الملابس حسب المقاس بأجود أنواع أخشاب الجوز والبلوط والإكسسوارات الأوروبية.',
  heroImageUrl: '/src/assets/images/hero_walnut_kitchen_1798824269199.jpg',
  heroCtaLabel: 'اطلب عرض سعر',
  aboutTitle: 'حرفية متوارثة تُنفَّذ بأدق معايير التشطيب الحديث',
  aboutBody:
    'نعمل في أبو نبيل منذ أكثر من خمسة عشر عاماً على تحويل الأخشاب الطبيعية المختارة إلى قطع أثاث ومطابخ تعيش لأجيال. تبدأ كل قطعة من معاينة المساحة ورفع المقاسات الدقيقة، مروراً بالتصميم ثلاثي الأبعاد واختيار القشرة والإكسسوارات الهيدروليكية الهادئة، وصولاً إلى التصنيع اليدوي والتركيب النظيف داخل منزلك أو مشروعك التجاري.',
  aboutImageUrl: '/src/assets/images/craft_workshop_detail_1798824270541.jpg',
  statYearsValue: '+15',
  statYearsLabel: 'عاماً من الخبرة المتواصلة',
  statProjectsValue: '+380',
  statProjectsLabel: 'مطبخاً ومشروع موبيليا منجز',
  statWarrantyValue: '10 سنوات',
  statWarrantyLabel: 'ضمان على الهيكل والمفصلات',
  statCustomValue: '100%',
  statCustomLabel: 'تفصيل حسب المقاس والذوق',
  phone: '+962 79 000 0000',
  whatsapp: '962790000000',
  email: 'info@abonabel.com',
  address: 'المنطقة الحرفية — الشارع الرئيسي، معرض وورشة أبو نبيل',
  workingHours: 'السبت – الخميس: 9:00 صباحاً – 7:00 مساءً',
  instagramUrl: '',
  facebookUrl: '',
  youtubeUrl: '',
  tiktokUrl: '',
  footerNote: 'جميع الحقوق محفوظة لورشة ومعرض Abo Nabel للنجارة والموبيليا والمطابخ.',
};

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'kitchen-walnut-travertine',
    title: 'مطبخ جوز مدخن مع جزيرة ترافرتين',
    category: 'مطابخ',
    summary: 'واجهات مخددة عمودياً من خشب الجوز مع إضاءة مخفية وإكسسوارات إغلاق هادئ.',
    description:
      'تصميم مطبخ مفتوح لفيلا سكنية يجمع بين دفء خشب الجوز الأمريكي المخدد وسطح رخام الترافرتين الطبيعي. جرى تجهيز الأدراج بسكك هيدروليكية ثقيلة ومخازن زوايا دوّارة للاستفادة الكاملة من كل سنتيمتر، مع دمج الأجهزة الكهربائية بالكامل داخل الخزائن.',
    imageUrl: '/src/assets/images/hero_walnut_kitchen_1798824269199.jpg',
    material: 'خشب جوز أمريكي طبيعي + ترافرتين مصقول',
    dimensions: '6.2 × 4.0 متر',
    location: 'فيلا خاصة — الحديقة الغربية',
    year: '2026',
    order: 1,
    isFeatured: true,
    isPublished: true,
  },
  {
    id: 'kitchen-oak-calacatta',
    title: 'مطبخ بلوط أبيض بجزيرة رخامية',
    category: 'مطابخ',
    summary: 'تصميم مشرق يجمع شرائح البلوط الطبيعي مع رخام كالاكاتا بتعريقات دافئة.',
    description:
      'مطبخ عائلي عملي يعتمد على الإضاءة الطبيعية وتناغم خطوط البلوط الرأسية مع كتلة الرخام الوسطية. تم معالجة الأخشاب بطبقة ورنيش مطفية مقاومة للرطوبة والحرارة وسهلة التنظيف اليومي، مع مقابض نحاسية مخفية.',
    imageUrl: '/src/assets/images/project_kitchen_island_1798824269021.jpg',
    material: 'بلوط أوروبي صلب + رخام كالاكاتا',
    dimensions: '5.4 × 3.8 متر',
    location: 'مشروع سكني — الحي الشمالي',
    year: '2026',
    order: 2,
    isFeatured: true,
    isPublished: true,
  },
  {
    id: 'living-walnut-majlis',
    title: 'مكتبة تلفاز وموبيليا صالة من الجوز',
    category: 'موبيليا',
    summary: 'تجليد جداري متكامل مع أرفف مضاءة وطاولة وسط نحتية من قطعة واحدة.',
    description:
      'تنفيذ متكامل لصالة استقبال عربية عصرية يتضمن وحدة تلفاز ممتدة من الأرض للسقف بتفاصيل تخديد عمودية وإضاءة LED دافئة مخفية لإبراز الديكورات، إضافة إلى طاولة قهوة منخشبة من الجوز الطبيعي بتعشيقات ظاهرة.',
    imageUrl: '/src/assets/images/project_majlis_living_1798824269488.jpg',
    material: 'جوز أمريكي مع قشرة طبيعية منتقاة',
    dimensions: 'عرض الجدار 4.8 متر',
    location: 'شقة بنتهاوس حديثة',
    year: '2026',
    order: 3,
    isFeatured: true,
    isPublished: true,
  },
  {
    id: 'wardrobe-smoked-oak',
    title: 'غرفة ملابس وخزائن زجاج مخدد',
    category: 'خزائن',
    summary: 'خزائن ممتدة للسقف بإطارات برونزية وزجاج مدخن وإنارة داخلية تلقائية.',
    description:
      'غرفة تبديل ملابس (Dressing Room) مصممة بعناية لتوزيع الملابس الطويلة والقصيرة والأدراج المبطنة للإكسسوارات والساعات. تعمل الإنارة الداخلية بحساس فتح الأبواب وتنسجم مع اللون البرونزي المطفأ للمقابض.',
    imageUrl: '/src/assets/images/project_bedroom_wardrobe_1798824270098.jpg',
    material: 'بلوط مدخن + زجاج برونزي مخدد',
    dimensions: '4.5 × 3.2 متر',
    location: 'جناح نوم رئيسي',
    year: '2025',
    order: 4,
    isFeatured: false,
    isPublished: true,
  },
  {
    id: 'dining-solid-walnut',
    title: 'طاولة طعام نحتية لثمانية أشخاص',
    category: 'موبيليا',
    summary: 'سطح خشب جوز صلب مع أرجل معشقة هندسياً وكراسي بلوط منحنية.',
    description:
      'طاولة طعام رئيسية مصنّعة بالكامل يدوياً من ألواح الجوز الطبيعي المجفف بالفرن لضمان الثبات ومنع الالتواء. تتميز بقاعدة تعشيق تقليدية متينة بدون براغٍ ظاهرة وترافقها كراسي مريحة بقماش بوكليه عاجي.',
    imageUrl: '/src/assets/images/project_dining_table_1798824269810.jpg',
    material: 'خشب جوز صلب + كراسي بلوط',
    dimensions: '2.6 × 1.1 متر',
    location: 'قاعة طعام عائلية',
    year: '2025',
    order: 5,
    isFeatured: false,
    isPublished: true,
  },
  {
    id: 'craft-joinery-panel',
    title: 'تفاصيل التعشيق اليدوي والتشطيبات',
    category: 'ديكور خشبي',
    summary: 'زوايا ذيل الحمامة التقليدية وأعمال تجليد الأبواب والأسقف الخشبية.',
    description:
      'نحرص في كل مشروع موبيليا أو مطبخ على اعتماد طرق التعشيق الهندسي المتينة التي تمنح الأدراج والخزائن عمراً طويلاً ومظهراً متقناً عند فتح كل ضلفة، مع دهانات طبيعية آمنة تبرز جمال عروق الخشب.',
    imageUrl: '/src/assets/images/craft_workshop_detail_1798824270541.jpg',
    material: 'أخشاب طبيعية مجففة ومعالجة بالزيت',
    dimensions: 'حسب طلب المشروع',
    location: 'ورشة أبو نبيل الرئيسية',
    year: '2026',
    order: 6,
    isFeatured: false,
    isPublished: true,
  },
];

export const DEFAULT_VIDEOS: VideoItem[] = [
  {
    id: 'video-kitchen-tour',
    title: 'جولة كاملة في مطبخ جوز مدخن بعد التسليم',
    category: 'مطابخ',
    description:
      'استعراض آلية فتح الأدراج الهيدروليكية، توزيع الإضاءة المخفية، وتفاصيل دمج رخام الترافرتين مع الخشب الطبيعي.',
    videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    thumbnailUrl: '/src/assets/images/hero_walnut_kitchen_1798824269199.jpg',
    duration: '03:20',
    order: 1,
    isPublished: true,
  },
  {
    id: 'video-workshop-joinery',
    title: 'من داخل الورشة: كيف نصنع التعشيق اليدوي',
    category: 'الورشة',
    description:
      'لقطات من مراحل قص الخشب الطبيعي، التجميع الدقيق، والصنفرة النهائية قبل مرحلة الطلاء المطفأ والتركيب.',
    videoUrl: 'https://www.youtube.com/watch?v=ysz5S6PUM-U',
    thumbnailUrl: '/src/assets/images/craft_workshop_detail_1798824270541.jpg',
    duration: '02:45',
    order: 2,
    isPublished: true,
  },
  {
    id: 'video-wardrobe-walkthrough',
    title: 'تصميم وتنفيذ غرفة ملابس فاخرة بإضاءة ذكية',
    category: 'خزائن',
    description:
      'تعرف على تقسيمات خزانة الملابس الحديثة والزجاج المخدد وكيف استثمرنا كامل ارتفاع الجدار للتخزين المنظم.',
    videoUrl: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
    thumbnailUrl: '/src/assets/images/project_bedroom_wardrobe_1798824270098.jpg',
    duration: '01:55',
    order: 3,
    isPublished: true,
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'service-kitchens',
    number: '01.',
    title: 'تصميم وتنفيذ المطابخ العصرية',
    description:
      'مطابخ ألمنيوم مكسوة بالخشب أو خشب طبيعي بالكامل مع رخام صناعي وطبيعي، وتوزيع هندسي لمثلث الحركة وإكسسوارات إغلاق ناعم.',
    order: 1,
    isPublished: true,
  },
  {
    id: 'service-furniture',
    number: '02.',
    title: 'الموبيليا وتفصيل غرف الجلوس والطعام',
    description:
      'تنفيذ طاولات طعام وقهوة، مكتبات تلفاز، ومجالس عربية حديثة بأخشاب الجوز والبلوط والزان وفق ألوان وديكور المنزل.',
    order: 2,
    isPublished: true,
  },
  {
    id: 'service-wardrobes',
    number: '03.',
    title: 'الخزائن وغرف الملابس المدمجة',
    description:
      'خزائن حائط ممتدة للسقف بأبواب سحاب أو مفصلية وزجاج مدخن وإنارة داخلية مخفية مع تقسيمات ذكية للأدراج والملحقات.',
    order: 3,
    isPublished: true,
  },
  {
    id: 'service-cladding',
    number: '04.',
    title: 'التجليد الجداري والأبواب والديكور الخشبي',
    description:
      'تجليد جدران وأسقف بشرائح خشبية عازلة وجمالية، مع تفصيل الأبواب الداخلية والمداخل الرئيسية بدقة تشطيب عالية.',
    order: 4,
    isPublished: true,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'testi-1',
    clientName: 'خالد المنصور',
    clientRole: 'صاحب فيلا سكنية',
    quote:
      'أبو نبيل سلّمنا المطبخ وغرفة الملابس في الموعد المتفق عليه تماماً. جودة الخشب وثقل المفصلات وهدوء الأدراج تفرق فعلاً عن أي شغل جاهز في السوق.',
    projectRef: 'مطبخ جوز مدخن وخزائن',
    order: 1,
    isPublished: true,
  },
  {
    id: 'testi-2',
    clientName: 'ريم الحسن',
    clientRole: 'مهندسة ديكور داخلي',
    quote:
      'أتعامل مع ورشة أبو نبيل في مشاريع عملائي منذ ثلاث سنوات، وأكثر ما يريحني هو دقة قراءة المخططات والتنفيذ النظيف لتفاصيل التعشيق والإضاءة المخفية.',
    projectRef: 'تجليد جداري وموبيليا صالة',
    order: 2,
    isPublished: true,
  },
  {
    id: 'testi-3',
    clientName: 'طارق العبدالله',
    clientRole: 'مالك شقة عائلية',
    quote:
      'طاولة الطعام ومكتبة التلفاز أصبحتا أبرز جزء في البيت. تعامل محترم من أول معاينة ورفع مقاسات حتى آخر يوم تركيب.',
    projectRef: 'طاولة طعام ووحدة تلفاز',
    order: 3,
    isPublished: true,
  },
];
