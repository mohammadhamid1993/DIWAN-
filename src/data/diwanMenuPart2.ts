import { Dish } from '../types/menu';

export const DIWAN_DISHES_PART_2: Dish[] = [
  /* ========================================================================
     6. المطبخ الأمريكي (American Cuisine — 7 أطباق)
     ======================================================================== */
  {
    id: 'am-1',
    categoryId: 'cat-american',
    nameAr: 'برغر سماش واغيو المزدوج',
    nameEn: 'Double Wagyu Smash Burger',
    description:
      'شريحتا لحم واغيو مشويتان بتقنية السماش على الصاج لحواف مقرمشة، مع شيدر معتّق ومخلل وبصل أحمر وصوص ديوان.',
    ingredients: ['شريحتا لحم واغيو طازج', 'جبنة شيدر معتّقة', 'خبز بريوش محمص بالزبدة', 'مخلل خيار وبصل أحمر', 'صوص ديوان السري'],
    preparation: 'تُكبس كرات اللحم على صاج شديد السخونة لتكوين قشرة كراميل لذيذة مع احتفاظ القلب بالعصارة.',
    portion: '340 غرام',
    calories: 780,
    prepTime: '14 دقيقة',
    price: 14500,
    allergens: ['الجلوتين', 'الألبان', 'البيض', 'السمسم'],
    image: '/images/dishes/burger-smash.webp',
    featured: true,
    signatureTag: 'الأكثر مبيعاً',
    mealPeriod: 'main',
    addons: [
      { id: 'ad-truffle-mayo', nameAr: 'مايونيز الكمأة', nameEn: 'Truffle Mayo', price: 1500, swatchColor: '#EFECE2' },
      { id: 'ad-cheddar-dip', nameAr: 'صوص شيدر دافئ', nameEn: 'Cheddar Dip', price: 2000, swatchColor: '#F3B43F' },
      { id: 'ad-chipotle', nameAr: 'شيبوتلي مدخن', nameEn: 'Chipotle', price: 1000, swatchColor: '#C8522E' }
    ]
  },
  {
    id: 'am-2',
    categoryId: 'cat-american',
    nameAr: 'برغر دجاج كرسبي بالبريوش',
    nameEn: 'Crispy Buttermilk Chicken Burger',
    description:
      'صدر دجاج مقلي بخلطة اللبن الرائب والتوابل الذهبية مع سلطة الكولسلو المقرمشة ومخلل الخيار وصوص السبايسي مايو.',
    ingredients: ['صدر دجاج منقوع باللبن', 'كولسلو طازجة', 'مخلل خيار', 'صوص سبايسي مايو', 'خبز بريوش وبطاطا'],
    preparation: 'يُنقع الدجاج 24 ساعة في اللبن الرائب والتوابل ويُقلى حتى يصبح ذهبياً مقرمشاً.',
    portion: '360 غرام',
    calories: 720,
    prepTime: '14 دقيقة',
    price: 10500,
    allergens: ['الجلوتين', 'الألبان', 'البيض'],
    image: '/images/dishes/burger-crispy.webp',
    mealPeriod: 'main'
  },
  {
    id: 'am-3',
    categoryId: 'cat-american',
    nameAr: 'برغر مشروم سويس والكمأة',
    nameEn: 'Truffle Mushroom Swiss Burger',
    description:
      'برغر لحم بقري فاخر مغطى بفطر البورتوبيللو المشوح بالزبدة والثوم مع جبنة السويس الذائبة والجرجير البري.',
    ingredients: ['قطعة لحم بقري أنغوس', 'فطر مشوح بالزبدة والثوم', 'جبنة سويس ذائبة', 'جرجير وصوص الكمأة', 'خبز بريوش حرفي'],
    preparation: 'يُشوح الفطر الطازج على نار عالية وتُذاب جبنة السويس فوق اللحم مباشرة.',
    portion: '330 غرام',
    calories: 710,
    prepTime: '15 دقيقة',
    price: 13500,
    allergens: ['الجلوتين', 'الألبان', 'البيض'],
    image: '/images/dishes/burger-mushroom.webp',
    mealPeriod: 'main'
  },
  {
    id: 'am-4',
    categoryId: 'cat-american',
    nameAr: 'برغر سموكي باربكيو وحلقات البصل',
    nameEn: 'Smoky BBQ Onion Ring Burger',
    description:
      'برغر مشوي على اللهب يعلوه بيكون بقري مدخن وحلقات بصل مقرمشة وجبنة شيدر وصلصة الباربكيو الأمريكية الغنية.',
    ingredients: ['لحم بقري مشوي', 'حلقات بصل مقرمشة', 'بيكون بقري مدخن', 'جبنة شيدر وصلصة باربكيو'],
    preparation: 'يُشوى اللحم على اللهب المباشر ويُجمع مع حلقات البصل الساخنة وصلصة الباربكيو.',
    portion: '370 غرام',
    calories: 820,
    prepTime: '15 دقيقة',
    price: 13000,
    allergens: ['الجلوتين', 'الألبان'],
    image: '/images/dishes/burger-bbq.webp',
    mealPeriod: 'main'
  },
  {
    id: 'am-5',
    categoryId: 'cat-american',
    nameAr: 'كومبو برغر الترافل وبطاطا البارميزان',
    nameEn: 'Truffle Burger & Parmesan Fries',
    description:
      'وجبة متكاملة تجمع بين برغر السماش المزدوج وبطاطا الترافل المقرمشة بالبارميزان مع صوص الثوم الكريمي.',
    ingredients: ['دبل سماش برغر', 'بطاطا مقرمشة بزيت الكمأة', 'جبنة بارميزان وبقدونس', 'صوص ثوم كريمي'],
    preparation: 'تُقلى البطاطا مرتين للقرمشة وتُقلب مع زيت الكمأة والبارميزان وتُقدم بجانب البرغر الساخن.',
    portion: '490 غرام',
    calories: 1020,
    prepTime: '16 دقيقة',
    price: 16500,
    allergens: ['الجلوتين', 'الألبان', 'البيض'],
    image: '/images/dishes/burger-truffle-combo.webp',
    mealPeriod: 'main'
  },
  {
    id: 'am-6',
    categoryId: 'cat-american',
    nameAr: 'سندويش فيلي ستيك بالجبن الذائب',
    nameEn: 'Classic Philly Cheesesteak Baguette',
    description:
      'شرائح ريب آي رقيقة مشوحة على الصاج مع البصل المكرمل والفلفل الأخضر ومغطاة بجبنة البروفولون الذائبة.',
    ingredients: ['شرائح ستيك ريب آي', 'بصل مكرمل وفلفل أخضر', 'جبنة بروفولون وشيدر', 'خبز باغيت فرنسي طري'],
    preparation: 'تُشوح شرائح الستيك بسرعة على صاج ساخن وتُخلط بالجبن الذائب داخل الباغيت الدافئ.',
    portion: '350 غرام',
    calories: 740,
    prepTime: '14 دقيقة',
    price: 13000,
    allergens: ['الجلوتين', 'الألبان'],
    image: '/images/dishes/wrap-philly.webp',
    mealPeriod: 'main'
  },
  {
    id: 'am-7',
    categoryId: 'cat-american',
    nameAr: 'كلوب سندويش ديوان الثلاثي',
    nameEn: 'Triple-Decker Diwan Club Sandwich',
    description:
      'ثلاث طبقات توست محمص محشوة بالدجاج المشوي وبيكون البقر المقرمش والشيدر والخس والطماطم مع البطاطا المقلية.',
    ingredients: ['توست محمص ثلاث طبقات', 'صدر دجاج مشوي', 'بيكون بقري وجبنة شيدر', 'خس وطماطم ومايونيز', 'بطاطا مقلية'],
    preparation: 'تُرتب الطبقات بتوازن وتُقطع إلى أرباع مثلثة وتُثبت بأعواد خشبية مع البطاطا.',
    portion: '420 غرام',
    calories: 760,
    prepTime: '14 دقيقة',
    price: 11000,
    allergens: ['الجلوتين', 'الألبان', 'البيض'],
    image: '/images/dishes/wrap-club.webp',
    mealPeriod: 'main'
  },

  /* ========================================================================
     7. المطبخ الآسيوي (Asian Cuisine — 6 أطباق)
     ======================================================================== */
  {
    id: 'as-1',
    categoryId: 'cat-asian',
    nameAr: 'تشكيلة سوشي السلمون والتونة الفاخرة',
    nameEn: 'Salmon & Tuna Sushi Platter',
    description:
      'طبق سوشي ياباني طازج يضم رولات الماكي وقطع النيغيري بالسلمون والتونة والأفوكادو مع الزنجبيل المخلل والوسابي.',
    ingredients: ['سلمون وتونة طازجة درجة ساشيمي', 'أرز سوشي متبل', 'أفوكادو وطحالب نوري', 'صلصة صويا ووسابي وزنجبيل'],
    preparation: 'يُحضر طازجاً عند الطلب على يد طاهي السوشي باستخدام أسماك مبردة يومياً.',
    portion: '320 غرام · 10 قطع',
    calories: 480,
    prepTime: '16 دقيقة',
    price: 21500,
    allergens: ['الأسماك', 'الصويا', 'السمسم'],
    image: '/images/dishes/as-sushi-platter.webp',
    featured: true,
    signatureTag: 'طازج يومياً',
    mealPeriod: 'main',
    addons: [
      { id: 'ad-spicy-mayo', nameAr: 'سبايسي مايو', nameEn: 'Spicy Mayo', price: 1500, swatchColor: '#E8734A' },
      { id: 'ad-unagi', nameAr: 'صوص ترياكي', nameEn: 'Unagi Glaze', price: 1500, swatchColor: '#3A1E14' }
    ]
  },
  {
    id: 'as-2',
    categoryId: 'cat-asian',
    nameAr: 'رامن ياباني باللحم والبيض المتبل',
    nameEn: 'Authentic Tonkotsu Beef Ramen',
    description:
      'نودلز الرامن اليابانية في مرق اللحم الغني المطهو 12 ساعة مع شرائح اللحم المشوي وبيضة أجيتاما المتبلة والنوري.',
    ingredients: ['مرق عظام مطهو 12 ساعة', 'نودلز رامن طازجة', 'شرائح لحم مشوي', 'بيض أجيتاما متبل بالصويا', 'نوري وبصل أخضر وبراعم الخيزران'],
    preparation: 'يُغلى المرق ببطء لنصف يوم ثم يُجمع مع النودلز الساخنة والإضافات اليابانية عند التقديم.',
    portion: '520 غرام',
    calories: 670,
    prepTime: '16 دقيقة',
    price: 15500,
    allergens: ['الجلوتين', 'البيض', 'الصويا', 'السمسم'],
    image: '/images/dishes/as-ramen.webp',
    mealPeriod: 'main'
  },
  {
    id: 'as-3',
    categoryId: 'cat-asian',
    nameAr: 'ديناميت تمبورا شرمب بالسيراتشا',
    nameEn: 'Crispy Dynamite Tempura Prawns',
    description:
      'روبيان مقلي بعجينة التمبورا اليابانية المقرمشة ومغلف بصوص السيراتشا الكريمي الحلو والحار مع السمسم الأسود.',
    ingredients: ['روبيان جامبو مقشر', 'دقيق تمبورا مقرمش', 'صوص ديناميت سيراتشا', 'سمسم أسود وثوم معمر'],
    preparation: 'يُغمس الروبيان في خليط التمبورا المثلج ويُقلى فوراً ثم يُقلب بخفة مع الصلصة.',
    portion: '270 غرام',
    calories: 530,
    prepTime: '12 دقيقة',
    price: 14000,
    allergens: ['القشريات', 'الجلوتين', 'البيض', 'السمسم'],
    image: '/images/dishes/as-dynamite-shrimp.webp',
    mealPeriod: 'main'
  },
  {
    id: 'as-4',
    categoryId: 'cat-asian',
    nameAr: 'باد تاي روبيان بالكاجو والليمون',
    nameEn: 'Thai Prawn Pad Thai Noodles',
    description:
      'نودلز الأرز التايلاندية المقلية في مقلاة الووك مع الروبيان المشوي وصلصة التمر هندي والفول السوداني والليمون.',
    ingredients: ['نودلز أرز تايلاندية', 'روبيان طازج', 'صلصة تمر هندي وسمك', 'فول سوداني محمص مجروش', 'براعم الفاصولياء وليمون'],
    preparation: 'تُقلى المكونات على لهب الووك القوي لمدة دقائق لتحفظ قرمشة الخضار ونكهة الدخان.',
    portion: '380 غرام',
    calories: 610,
    prepTime: '14 دقيقة',
    price: 15000,
    allergens: ['القشريات', 'المكسرات', 'البيض', 'الأسماك'],
    image: '/images/dishes/as-pad-thai.webp',
    mealPeriod: 'main'
  },
  {
    id: 'as-5',
    categoryId: 'cat-asian',
    nameAr: 'دجاج سويت آند ساور بالسمسم',
    nameEn: 'Sweet & Sour Sesame Chicken',
    description:
      'مكعبات دجاج مقرمشة مغطاة بصلصة الأناناس الحلوة والحامضة مع الفلفل الملون والسمسم والأرز الياسمين المطهو بالبخار.',
    ingredients: ['صدور دجاج مقرمشة', 'صلصة أناناس حلوة وحامضة', 'فلفل ملون وأناناس طازج', 'سمسم محمص وأرز ياسمين'],
    preparation: 'يُقلى الدجاج ويُقلب سريعاً مع الصلصة اللامعة والخضار في الووك.',
    portion: '430 غرام',
    calories: 690,
    prepTime: '15 دقيقة',
    price: 13500,
    allergens: ['الجلوتين', 'الصويا', 'السمسم'],
    image: '/images/dishes/as-sesame-chicken.webp',
    mealPeriod: 'main'
  },
  {
    id: 'as-6',
    categoryId: 'cat-asian',
    nameAr: 'بيف ترياكي تيبانياكي بالبروكلي',
    nameEn: 'Beef Teriyaki & Tenderstem Broccoli',
    description:
      'شرائح تندرلوين بقري طرية مشوحة على طريقة التيبانياكي بصلصة الترياكي بالزنجبيل مع البروكلي والجزر والسمسم.',
    ingredients: ['تندرلوين لحم بقري', 'صلصة ترياكي بالزنجبيل', 'بروكلي طري وجزر', 'زيت سمسم وبذور سمسم'],
    preparation: 'تُشوح شرائح اللحم الساخنة وتُلمع بصلصة الترياكي المعتقة على صاج التيبانياكي.',
    portion: '360 غرام',
    calories: 560,
    prepTime: '14 دقيقة',
    price: 17000,
    allergens: ['الصويا', 'السمسم', 'الجلوتين'],
    image: '/images/dishes/as-beef-teriyaki.webp',
    mealPeriod: 'main'
  },

  /* ========================================================================
     8. المقبلات والسلطات (Appetizers & Salads — 9 أطباق)
     ======================================================================== */
  {
    id: 'ap-1',
    categoryId: 'cat-appetizers-salads',
    nameAr: 'سلطة سيزر السلمون المشوي',
    nameEn: 'Grilled Salmon Caesar Salad',
    description:
      'فيليه سلمون نرويجي مشوي بتتبيلة الأعشاب فوق أوراق الخس الروماني المقرمشة والطماطم الكرزية ورقائق البارميزان.',
    ingredients: ['فيليه سلمون نرويجي مشوي', 'خس روماني طازج', 'طماطم كرزية', 'رقائق بارميزان معتّق', 'صلصة سيزر منزلية'],
    preparation: 'يُشوى السلمون على الجلد لقرمشة مثالية ويُوضع دافئاً فوق الخس الطازج.',
    portion: '340 غرام',
    calories: 440,
    prepTime: '14 دقيقة',
    price: 16000,
    allergens: ['الأسماك', 'الألبان', 'البيض', 'الجلوتين'],
    image: '/images/dishes/app-salmon-caesar.webp',
    featured: true,
    signatureTag: 'اختيار صحي',
    mealPeriod: 'main',
    addons: [
      { id: 'ad-curry-tahini', nameAr: 'كاري طحينة', nameEn: 'Curry Tahini', price: 1500, swatchColor: '#E5BE3B' },
      { id: 'ad-chipotle-ranch', nameAr: 'شيبوتلي رانش', nameEn: 'Chipotle Ranch', price: 1500, swatchColor: '#E9C6B0' },
      { id: 'ad-balsamic', nameAr: 'بلسميك توت', nameEn: 'Berry Balsamic', price: 1500, swatchColor: '#2A1812' }
    ]
  },
  {
    id: 'ap-2',
    categoryId: 'cat-appetizers-salads',
    nameAr: 'تبولة لبنانية بالرمان والليمون',
    nameEn: 'Classic Lebanese Tabbouleh',
    description:
      'بقدونس مفروم يدوياً بدقة مع النعناع الطازج والطماطم المفرومة والبرغل الناعم وعصير الليمون وزيت الزيتون البكر.',
    ingredients: ['بقدونس طازج مفروم ناعم', 'طماطم حمراء ناضجة', 'برغل ناعم منقوع بالليمون', 'نعناع وبصل أخضر', 'زيت زيتون بكر'],
    preparation: 'تُفرم الخضار بالسكين الحادة لحظة الطلب للحفاظ على نضارتها ومنع ذبولها.',
    portion: '240 غرام',
    calories: 210,
    prepTime: '8 دقائق',
    price: 6500,
    allergens: ['الجلوتين'],
    image: '/images/dishes/app-tabbouleh.webp',
    mealPeriod: 'main'
  },
  {
    id: 'ap-3',
    categoryId: 'cat-appetizers-salads',
    nameAr: 'فتوش مقرمش بدبس الرمان والسماق',
    nameEn: 'Crispy Pomegranate Fattoush',
    description:
      'خضار حديقة طازجة من الخيار والفجل والبقلة مع حبات الرمان الياقوتية والخبز المقرمش وتتبيلة السماق ودبس الرمان.',
    ingredients: ['خس وخيار وفجل أحمر', 'خبز عربي مقرمش', 'حب رمان طازج', 'سماق بلدي ودبس رمان', 'زيت زيتون وليمون'],
    preparation: 'تُتبل الخضار بدبس الرمان وتُضاف قطع الخبز المقرمش في اللحظة الأخيرة.',
    portion: '270 غرام',
    calories: 260,
    prepTime: '8 دقائق',
    price: 7000,
    allergens: ['الجلوتين'],
    image: '/images/dishes/app-fattoush.webp',
    mealPeriod: 'main'
  },
  {
    id: 'ap-4',
    categoryId: 'cat-appetizers-salads',
    nameAr: 'محمرة سورية بالفليفلة المشوية والجوز',
    nameEn: 'Roasted Pepper & Walnut Muhammara',
    description:
      'معجون الفليفلة الحمراء المشوية على النار مع الجوز المحمص ودبس الرمان والكمون وزيت الزيتون البكر.',
    ingredients: ['فليفلة حمراء مشوية', 'جوز محمص مجروش', 'دبس رمان أصلي', 'بقسماط وزيت زيتون بكر'],
    preparation: 'تُشوى الفليفلة وتُقشر ثم تُطحن بخشونة متعمدة مع الجوز والتوابل.',
    portion: '230 غرام',
    calories: 380,
    prepTime: '8 دقائق',
    price: 7000,
    allergens: ['المكسرات', 'الجلوتين'],
    image: '/images/dishes/app-muhammara.webp',
    mealPeriod: 'main'
  },
  {
    id: 'ap-5',
    categoryId: 'cat-appetizers-salads',
    nameAr: 'تشيلي تشيز فرايز بالهالبينو',
    nameEn: 'Loaded Chili Cheese Fries',
    description:
      'بطاطا مقلية ذهبية مغطاة بصلصة الشيدر الساخنة واللحم البقري المتبل وشرائح الهالبينو وصوص الرانش.',
    ingredients: ['بطاطا مقرمشة', 'صلصة جبنة شيدر دافئة', 'لحم بقري مفروم متبل', 'هالبينو وصوص رانش'],
    preparation: 'تُقلى البطاطا وتُغمر بالجبن واللحم الساخن داخل طبق التقديم.',
    portion: '350 غرام',
    calories: 690,
    prepTime: '11 دقيقة',
    price: 7500,
    allergens: ['الألبان'],
    image: '/images/dishes/app-cheese-fries.webp',
    mealPeriod: 'main'
  },
  {
    id: 'ap-6',
    categoryId: 'cat-appetizers-salads',
    nameAr: 'أجنحة بافلو مقرمشة بصوص الرانش',
    nameEn: 'Crispy Buffalo Chicken Wings',
    description:
      'ثماني قطع أجنحة دجاج مقلية ومغلفة بصلصة البافلو الحارة والسمسم، تُقدم مع صوص الرانش وأعواد الكرفس.',
    ingredients: ['8 قطع أجنحة دجاج', 'صلصة بافلو كلاسيكية', 'بذور سمسم وبصل أخضر', 'صوص رانش وكرفس طازج'],
    preparation: 'تُقلى الأجنحة حتى القرمشة وتُقلب في صلصة البافلو بالزبدة.',
    portion: '340 غرام · 8 قطع',
    calories: 640,
    prepTime: '14 دقيقة',
    price: 9000,
    allergens: ['الألبان', 'السمسم'],
    image: '/images/dishes/app-wings.webp',
    mealPeriod: 'main'
  },
  {
    id: 'ap-7',
    categoryId: 'cat-appetizers-salads',
    nameAr: 'أصابع موزاريلا مقرمشة بالمارينارا',
    nameEn: 'Golden Fried Mozzarella Sticks',
    description:
      'ست أصابع جبنة موزاريلا مغلفة بالبقسماط الإيطالي بالأعشاب، مقلية حتى الذوبان وتقدم مع صلصة المارينارا الدافئة.',
    ingredients: ['جبنة موزاريلا صافية', 'بقسماط إيطالي بالأوريغانو', 'صلصة طماطم مارينارا'],
    preparation: 'تُقلى على حرارة عالية سريعاً للحصول على طبقة مقرمشة وجبنة مطاطية من الداخل.',
    portion: '240 غرام · 6 قطع',
    calories: 520,
    prepTime: '9 دقائق',
    price: 6500,
    allergens: ['الألبان', 'الجلوتين', 'البيض'],
    image: '/images/dishes/app-mozzarella.webp',
    mealPeriod: 'main'
  },
  {
    id: 'ap-8',
    categoryId: 'cat-appetizers-salads',
    nameAr: 'ناتشوز وحلقات بصل مقرمشة',
    nameEn: 'Crispy Onion Rings & Nachos',
    description:
      'طبق مشاركة يجمع حلقات البصل الذهبية ورقائق التورتيلا المقرمشة مع الغواكامولي والصلصة المكسيكية.',
    ingredients: ['رقائق تورتيلا ذرة', 'حلقات بصل مقلية', 'غواكامولي طازج', 'صلصة طماطم مكسيكية'],
    preparation: 'تُقلى حلقات البصل طازجة وتُرتب حول رقائق الذرة والغموسات.',
    portion: '330 غرام',
    calories: 610,
    prepTime: '11 دقيقة',
    price: 8000,
    allergens: ['الجلوتين'],
    image: '/images/dishes/app-onion-nachos.webp',
    mealPeriod: 'main'
  },
  {
    id: 'ap-9',
    categoryId: 'cat-appetizers-salads',
    nameAr: 'راب سيزر الدجاج المقرمش',
    nameEn: 'Crispy Chicken Caesar Wrap',
    description:
      'أصابع دجاج مقرمشة ملفوفة في خبز التورتيلا مع خس الرومين والطماطم وجبنة الشيدر وصلصة الرانش.',
    ingredients: ['ستربس دجاج مقرمش', 'خبز تورتيلا طري', 'خس رومين وطماطم', 'جبنة شيدر وصوص رانش'],
    preparation: 'يُلف الدجاج الساخن مع الخضار الطازجة وتُحمص اللفة خفيفاً وتُقسم لنصفين.',
    portion: '290 غرام',
    calories: 540,
    prepTime: '11 دقيقة',
    price: 8500,
    allergens: ['الجلوتين', 'الألبان', 'البيض'],
    image: '/images/dishes/wrap-crispy-ranch.webp',
    mealPeriod: 'main'
  },

  /* ========================================================================
     9. الحلويات (Desserts — 6 أطباق)
     ======================================================================== */
  {
    id: 'ds-1',
    categoryId: 'cat-desserts',
    nameAr: 'تيراميسو إيطالي بالماسكاربوني والقهوة',
    nameEn: 'Classic Mascarpone Tiramisu',
    description:
      'طبقات بسكويت السافوياردي المشبع بالإسبرسو الإيطالي وكريمة الماسكاربوني المخفوقة مع رشة كاكاو داكن فاخر.',
    ingredients: ['جبنة ماسكاربوني إيطالية', 'بسكويت سافوياردي', 'قهوة إسبرسو محمصة', 'مسحوق كاكاو هولندي داكن'],
    preparation: 'يُبرد لمدة 12 ساعة لتتماسك الطبقات ويُرَش بالكاكاو مباشرة قبل التقديم.',
    portion: '190 غرام',
    calories: 430,
    prepTime: '5 دقائق',
    price: 8500,
    allergens: ['الألبان', 'البيض', 'الجلوتين'],
    image: '/images/dishes/des-tiramisu.webp',
    featured: true,
    mealPeriod: 'sweets_drinks'
  },
  {
    id: 'ds-2',
    categoryId: 'cat-desserts',
    nameAr: 'تشيز كيك سان سيباستيان بالشوكولاتة',
    nameEn: 'Burnt Basque San Sebastian',
    description:
      'كعكة الجبن الباسكية المخبوزة على حرارة عالية بقلب كريمي ناعم، تُقدم مع صبّة شوكولاتة بلجيكية دافئة.',
    ingredients: ['جبنة كريمية فاخرة', 'كريمة خفق طازجة', 'فانيليا طبيعية', 'شوكولاتة بلجيكية ذائبة'],
    preparation: 'تُخبز على درجة حرارة عالية لتكتسب السطح المكرمل مع قلب شبه سائل.',
    portion: '210 غرام',
    calories: 520,
    prepTime: '6 دقائق',
    price: 9500,
    allergens: ['الألبان', 'البيض', 'الصويا'],
    image: '/images/dishes/des-san-sebastian.webp',
    signatureTag: 'تذوب في الفم',
    mealPeriod: 'sweets_drinks'
  },
  {
    id: 'ds-3',
    categoryId: 'cat-desserts',
    nameAr: 'كنافة نابلسية ساخنة بالفستق الحلبي',
    nameEn: 'Hot Crispy Kunafa Nabulsi',
    description:
      'كنافة ذهبية مقرمشة محشوة بجبنة العكاوي النابلسية الذائبة، مسقية بقطر ماء الزهر ومزينة بالفستق الحلبي.',
    ingredients: ['شعيرية كنافة بالسمن الحيواني', 'جبنة عكاوي ونابلسية', 'فستق حلبي محمص', 'شيرة بماء الزهر'],
    preparation: 'تُحمص في صينية نحاسية عند الطلب وتُقلب ساخنة مع القطر الفاتر.',
    portion: '240 غرام',
    calories: 560,
    prepTime: '14 دقيقة',
    price: 8500,
    allergens: ['الألبان', 'الجلوتين', 'المكسرات'],
    image: '/images/dishes/des-kunafa-nabulsi.webp',
    mealPeriod: 'sweets_drinks'
  },
  {
    id: 'ds-4',
    categoryId: 'cat-desserts',
    nameAr: 'تشيز كيك كنافة الفستق والورد',
    nameEn: 'Pistachio Kunafa Cheesecake',
    description:
      'قطعة تشيز كيك فاخرة بنكهة الفستق الحلبي تعلوها طبقة كنافة محمصة مقرمشة وبتلات الورد الدمشقي.',
    ingredients: ['كريمة الفستق الحلبي', 'كنافة محمصة بالزبدة', 'بسكويت مكرمل', 'بتلات ورد دمشقي'],
    preparation: 'تُجمع طبقات التشيز كيك الباردة وتُتوج بالكنافة المقرمشة والفستق المجروش.',
    portion: '200 غرام',
    calories: 540,
    prepTime: '5 دقائق',
    price: 9000,
    allergens: ['الألبان', 'الجلوتين', 'المكسرات'],
    image: '/images/dishes/dessert-pistachio-kunafa.webp',
    mealPeriod: 'sweets_drinks'
  },
  {
    id: 'ds-5',
    categoryId: 'cat-desserts',
    nameAr: 'لافا كيك شوكولاتة بلجيكية دافئة',
    nameEn: 'Belgian Chocolate Lava Cake',
    description:
      'كيك شوكولاتة مخبوز طازجاً بقلب غني سائل من الشوكولاتة الداكنة، يُقدم مع كرة آيس كريم الفانيليا والتوت.',
    ingredients: ['شوكولاتة بلجيكية داكنة', 'زبدة وكاكاو خام', 'آيس كريم فانيليا طبيعية', 'توت طازج'],
    preparation: 'يُخبز لـ 11 دقيقة في الفرن قبل التقديم مباشرة لضمان سيلان القلب الدافئ.',
    portion: '220 غرام',
    calories: 570,
    prepTime: '13 دقيقة',
    price: 8500,
    allergens: ['الجلوتين', 'الألبان', 'البيض'],
    image: '/images/dishes/dessert-lava-cake.webp',
    mealPeriod: 'sweets_drinks'
  },
  {
    id: 'ds-6',
    categoryId: 'cat-desserts',
    nameAr: 'أم علي بالمكسرات المحمصة وماء الورد',
    nameEn: 'Warm Royal Umm Ali',
    description:
      'رقائق عجينة الميل فوي المخبوزة في الحليب المكثف بالهيل والقشطة مع الفستق واللوز وجوز الهند والورد.',
    ingredients: ['رقائق ميل فوي هشة', 'حليب كامل الدسم وقشطة', 'لوز وفستق محمص', 'جوز هند وماء ورد وهيل'],
    preparation: 'تُخبز في طاجن فخاري حتى يتحمر الوجه بالقشطة الذهبية وتُقدم ساخنة.',
    portion: '260 غرام',
    calories: 510,
    prepTime: '14 دقيقة',
    price: 7500,
    allergens: ['الجلوتين', 'الألبان', 'المكسرات'],
    image: '/images/dishes/des-umm-ali.webp',
    mealPeriod: 'sweets_drinks'
  },

  /* ========================================================================
     10. المشروبات الساخنة والباردة (Hot & Cold Drinks — 10 مشروبات)
     ======================================================================== */
  {
    id: 'dr-1',
    categoryId: 'cat-drinks',
    nameAr: 'كابتشينو مختص برسم اللاتيه آرت',
    nameEn: 'Artisanal Flat White Cappuccino',
    description:
      'جرعة مزدوجة من حبوب الأرابيكا المختصة المحمصة حديثاً مع رغوة حليب مخملية مبخرة بدرجة حرارة مثالية.',
    ingredients: ['حبوب قهوة مختصة إثيوبية', 'حليب طازج كامل الدسم'],
    preparation: 'تُستخلص قهوة الإسبريسو بضغط 9 بار وتُسكب فوقها رغوة الحليب الحريرية.',
    portion: '240 مل',
    calories: 130,
    prepTime: '4 دقائق',
    price: 4500,
    allergens: ['الألبان'],
    image: '/images/dishes/drk-cappuccino.webp',
    mealPeriod: 'sweets_drinks'
  },
  {
    id: 'dr-2',
    categoryId: 'cat-drinks',
    nameAr: 'ماتشا لاتيه ياباني احتفالي',
    nameEn: 'Ceremonial Hot Matcha Latte',
    description:
      'مسحوق الماتشا الياباني الأخضر الفاخر من منطقة أوجي مخفوق يدوياً بالفرشاة التقليدية مع الحليب المبخر.',
    ingredients: ['شاي ماتشا ياباني احتفالي', 'حليب طازج أو حليب شوفان اختياري', 'رشة عسل خفيفة'],
    preparation: 'يُخفق الماتشا بماء دافئ على درجة 75 مئوية ثم يُدمج مع الحليب المخملي.',
    portion: '260 مل',
    calories: 145,
    prepTime: '5 دقائق',
    price: 5500,
    allergens: ['الألبان'],
    image: '/images/dishes/drk-matcha-latte.webp',
    mealPeriod: 'sweets_drinks'
  },
  {
    id: 'dr-3',
    categoryId: 'cat-drinks',
    nameAr: 'قهوة تركية وعربية بالهيل والتمر',
    nameEn: 'Cardamom Arabic & Turkish Coffee',
    description:
      'قهوة مطحونة ناعماً ومغلية ببطء على الطريقة التقليدية مع الهيل الطازج، تُقدم مع حبات تمر المجدول الفاخر.',
    ingredients: ['بن تركي أو عربي أشقر فاخر', 'حبات هيل خضراء مطحونة', 'تمر مجدول فاخر'],
    preparation: 'تُغلى القهوة على نار هادئة في الركوة النحاسية لتكوين رغوة غنية متماسكة.',
    portion: '140 مل',
    calories: 65,
    prepTime: '6 دقائق',
    price: 4000,
    allergens: [],
    image: '/images/dishes/drk-arabic-turkish-coffee.webp',
    mealPeriod: 'sweets_drinks'
  },
  {
    id: 'dr-4',
    categoryId: 'cat-drinks',
    nameAr: 'كولر الرمان والنعناع الفوار',
    nameEn: 'Sparkling Pomegranate Mint Cooler',
    description:
      'مشروب منعش يجمع عصير الرمان الطبيعي مع حبوب الرمان الطازجة والنعناع والماء الفوار والثلج.',
    ingredients: ['عصير رمان طبيعي 100%', 'حبوب رمان طازجة', 'نعناع وليمون', 'ماء فوار ومكعبات ثلج'],
    preparation: 'يُخفق عصير الرمان مع الليمون ويُسكب فوق الثلج والماء الفوار للحفاظ على الفقاعات.',
    portion: '340 مل',
    calories: 120,
    prepTime: '4 دقائق',
    price: 5000,
    allergens: [],
    image: '/images/dishes/drk-pomegranate-cooler.webp',
    featured: true,
    mealPeriod: 'sweets_drinks'
  },
  {
    id: 'dr-5',
    categoryId: 'cat-drinks',
    nameAr: 'آيس كوفي إسبريسو بارد',
    nameEn: 'Classic Iced Espresso Latte',
    description:
      'قهوة إسبرسو مزدوجة مبردة مع الحليب الطازج ومكعبات الثلج النقية لنكهة متوازنة ومنعشة طوال اليوم.',
    ingredients: ['إسبرسو مزدوج', 'حليب بارد طازج', 'مكعبات ثلج'],
    preparation: 'يُسكب الإسبريسو الساخن مباشرة فوق الثلج والحليب البارد.',
    portion: '350 مل',
    calories: 140,
    prepTime: '4 دقائق',
    price: 4500,
    allergens: ['الألبان'],
    image: '/images/dishes/drink-iced-coffee.webp',
    mealPeriod: 'sweets_drinks'
  },
  {
    id: 'dr-6',
    categoryId: 'cat-drinks',
    nameAr: 'آيس كراميل ماكياتو مثلج',
    nameEn: 'Iced Caramel Macchiato',
    description:
      'طبقات من الحليب البارد بالفانيليا والإسبرسو المحمص وخطوط صوص الكراميل المملح المنزلي.',
    ingredients: ['قهوة إسبرسو مختصة', 'حليب بارد وفانيليا', 'صوص كراميل مملح', 'ثلج'],
    preparation: 'تُرتب الطبقات في كوب زجاجي طويل وتُزين بالكراميل.',
    portion: '360 مل',
    calories: 210,
    prepTime: '5 دقائق',
    price: 5000,
    allergens: ['الألبان'],
    image: '/images/dishes/drink-caramel-latte.webp',
    mealPeriod: 'sweets_drinks'
  },
  {
    id: 'dr-7',
    categoryId: 'cat-drinks',
    nameAr: 'موهيتو فراولة ونعناع طازج',
    nameEn: 'Fresh Strawberry Mint Mojito',
    description:
      'فراولة مهروسة طازجة مع أوراق النعناع الأخضر وشرائح الليمون الحامض والثلج المجروش والصودا المنعشة.',
    ingredients: ['فراولة طازجة', 'أوراق نعناع خضراء', 'ليمون حامض', 'صودا وثلج مجروش'],
    preparation: 'تُهرس الفراولة مع النعناع والليمون بلطف وتُكمل بالصودا المثلجة.',
    portion: '360 مل',
    calories: 135,
    prepTime: '5 دقائق',
    price: 4500,
    allergens: [],
    image: '/images/dishes/drink-strawberry-mojito.webp',
    mealPeriod: 'sweets_drinks'
  },
  {
    id: 'dr-8',
    categoryId: 'cat-drinks',
    nameAr: 'موهيتو مانجو وباشن فروت استوائي',
    nameEn: 'Tropical Mango Passion Mojito',
    description:
      'مزيج استوائي حيوي من لب الباشن فروت الطبيعي والمانجو مع النعناع وشرائح الليمون والماء الفوار.',
    ingredients: ['باشن فروت ومانجو طبيعي', 'نعناع طازج', 'ليمون ومكعبات ثلج', 'ماء فوار'],
    preparation: 'يُمزج العصير الاستوائي مع النعناع ويُقدم مبرداً مع بذور الباشن فروت.',
    portion: '360 مل',
    calories: 155,
    prepTime: '5 دقائق',
    price: 5500,
    allergens: [],
    image: '/images/dishes/drink-mango-passion.webp',
    mealPeriod: 'sweets_drinks'
  },
  {
    id: 'dr-9',
    categoryId: 'cat-drinks',
    nameAr: 'موهيتو حمضيات ونعناع منعش',
    nameEn: 'Zesty Citrus & Mint Sparkler',
    description:
      'شرائح البرتقال والليمون الطازجة مع النعناع والثلج البارد والماء الفوار لمذاق حيوي خفيف.',
    ingredients: ['برتقال وليمون طازج', 'نعناع أخضر', 'ماء فوار وثلج'],
    preparation: 'تُعصر الحمضيات برفق داخل الكوب وتُغمر بالماء الفوار والثلج.',
    portion: '350 مل',
    calories: 95,
    prepTime: '4 دقائق',
    price: 4500,
    allergens: [],
    image: '/images/dishes/drink-citrus-mint.webp',
    mealPeriod: 'sweets_drinks'
  },
  {
    id: 'dr-10',
    categoryId: 'cat-drinks',
    nameAr: 'ثنائي ديوان المثلج المميز',
    nameEn: 'Diwan Signature Iced Duo',
    description:
      'عرض ضيافة يجمع بين آيس كراميل ماكياتو مع موهيتو الباشن فروت الاستوائي للمشاركة أو التجربة المزدوجة.',
    ingredients: ['آيس كراميل ماكياتو', 'موهيتو باشن فروت', 'ثلج ونعناع'],
    preparation: 'يُحضر الكوبان معاً طازجين عند الطلب ويُقدمان معاً.',
    portion: '2 × 350 مل',
    calories: 365,
    prepTime: '6 دقائق',
    price: 9000,
    allergens: ['الألبان'],
    image: '/images/dishes/drink-duo.webp',
    mealPeriod: 'sweets_drinks'
  }
];
