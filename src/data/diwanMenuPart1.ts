import { Dish } from '../types/menu';

export const DIWAN_DISHES_PART_1: Dish[] = [
  /* ========================================================================
     1. الفطور الشرقي (Oriental Breakfast — 8 أطباق)
     ======================================================================== */
  {
    id: 'ob-1',
    categoryId: 'cat-oriental-breakfast',
    nameAr: 'شكشوكة ديوان الخاصة',
    nameEn: 'Diwan Spiced Shakshuka',
    description:
      'ثلاث بيضات بلدية مسلوقة بهدوء داخل صلصة طماطم طازجة مطبوخة بالفلفل المشوي والثوم والكمون في مقلاة حديدية ساخنة.',
    ingredients: ['بيض بلدي طازج', 'طماطم كرزية ومهروسة', 'فلفل رومي مشوي', 'بصل مكرمل وثوم', 'كمون وبابريكا مدخنة', 'بقدونس طازج وخبز دافئ'],
    preparation: 'تُطهى الصلصة على نار هادئة لمدة 20 دقيقة حتى تتكثف النكهات ثم يُطهى البيض بداخلها وتُقدم ساخنة.',
    portion: '380 غرام',
    calories: 410,
    prepTime: '14 دقيقة',
    price: 8500,
    allergens: ['البيض', 'الجلوتين'],
    image: '/images/dishes/ob-shakshuka.webp',
    featured: true,
    signatureTag: 'مختارات الفطور',
    mealPeriod: 'breakfast',
    addons: [
      { id: 'ad-feta', nameAr: 'جبنة فيتا', nameEn: 'Feta', price: 1500, swatchColor: '#F3F1EC' },
      { id: 'ad-tahini', nameAr: 'طحينة سمسم', nameEn: 'Tahini', price: 1000, swatchColor: '#DFC79F' },
      { id: 'ad-harissa', nameAr: 'هريسة حارة', nameEn: 'Harissa', price: 1000, swatchColor: '#C83E2B' }
    ]
  },
  {
    id: 'ob-2',
    categoryId: 'cat-oriental-breakfast',
    nameAr: 'حمص كريمي بزيت الزيتون البكر',
    nameEn: 'Velvety Hummus & EVOO',
    description:
      'حمص مطحون بالثلج والطحينة الفاخرة بقوام حريري غني، مزين بحبات الحمص الكاملة والكمون والبابريكا وزيت الزيتون البكر.',
    ingredients: ['حمص حب مسلوق', 'طحينة سمسم نقية', 'عصير ليمون طازج', 'زيت زيتون بكر ممتاز', 'ثوم ناعم وبابريكا'],
    preparation: 'يُخفق الحمص المسلوق مع مكعبات الثلج والطحينة والليمون حتى يصل إلى قوام كريمي ناعم.',
    portion: '260 غرام',
    calories: 360,
    prepTime: '8 دقائق',
    price: 6000,
    allergens: ['السمسم', 'الجلوتين'],
    image: '/images/dishes/ob-hummus.webp',
    mealPeriod: 'breakfast',
    addons: [
      { id: 'ad-pinenuts', nameAr: 'صنوبر محمص', nameEn: 'Pine Nuts', price: 2500, swatchColor: '#D9AE6B' },
      { id: 'ad-saj', nameAr: 'خبز صاج', nameEn: 'Saj Bread', price: 1000, swatchColor: '#E8D5B7' }
    ]
  },
  {
    id: 'ob-3',
    categoryId: 'cat-oriental-breakfast',
    nameAr: 'كاهي وقيمر عراقي أصيل',
    nameEn: 'Authentic Iraqi Kahi & Qaimar',
    description:
      'رقائق عجينة الكاهي الذهبية الهشة المخبوزة بالزبدة، تُقدم دافئة مع القيمر العراقي الطازج والعسل الطبيعي والفستق الحلبي.',
    ingredients: ['عجينة كاهي مورّقة', 'قيمر جاموس طازج', 'عسل سدر طبيعي', 'فستق حلبي مجروش', 'قطر الهيل والزعفران'],
    preparation: 'تُخبز طبقات الكاهي في الفرن الحجري حتى تتقرمش ثم تُسقى بشيرة الهيل الدافئة عند التقديم.',
    portion: '300 غرام',
    calories: 590,
    prepTime: '12 دقيقة',
    price: 9500,
    allergens: ['الجلوتين', 'الألبان', 'المكسرات'],
    image: '/images/dishes/ob-kahi-qaimar.webp',
    featured: true,
    mealPeriod: 'breakfast',
    addons: [
      { id: 'ad-qaimar-extra', nameAr: 'قيمر إضافي', nameEn: 'Extra Qaimar', price: 3000, swatchColor: '#FAF7F0' },
      { id: 'ad-honey', nameAr: 'عسل طبيعي', nameEn: 'Wild Honey', price: 2000, swatchColor: '#D9821E' }
    ]
  },
  {
    id: 'ob-4',
    categoryId: 'cat-oriental-breakfast',
    nameAr: 'فول مدمس بالكمون والليمون',
    nameEn: 'Spiced Foul Medames',
    description:
      'فول مدمس مطهو على نار هادئة مع تتبيلة الليمون والثوم والكمون، يعلوه الطماطم المفرومة والبقدونس وزيت الزيتون.',
    ingredients: ['فول عريض مطهو', 'طماطم طازجة', 'بقدونس مفروم', 'كمون محمص وليمون', 'زيت زيتون بكر'],
    preparation: 'يُهرس الفول جزئياً ويُقلب مع تتبيلة الثوم والليمون الدافئة ويُقدم مع الخبز العربي.',
    portion: '320 غرام',
    calories: 340,
    prepTime: '10 دقائق',
    price: 5500,
    allergens: ['الجلوتين'],
    image: '/images/dishes/ob-foul.webp',
    mealPeriod: 'breakfast',
    addons: [
      { id: 'ad-tahini-foul', nameAr: 'صوص طحينة', nameEn: 'Tahini', price: 1000, swatchColor: '#DFC79F' },
      { id: 'ad-olives', nameAr: 'زيتون كلاماتا', nameEn: 'Olives', price: 1500, swatchColor: '#4A3142' }
    ]
  },
  {
    id: 'ob-5',
    categoryId: 'cat-oriental-breakfast',
    nameAr: 'حلوم مشوي مع طماطم كرزية',
    nameEn: 'Grilled Halloumi & Confit Tomatoes',
    description:
      'شرائح جبنة الحلوم القبرصية المشوية على الصاج حتى تكتسب لوناً ذهبياً مع طماطم كرزية مشوية وزيتون وأوراق نعناع.',
    ingredients: ['جبنة حلوم قبرصية', 'طماطم كرزية مشوية', 'زيتون كلاماتا', 'نعناع طازج وزعتر', 'زيت زيتون بكر'],
    preparation: 'تُشوى شرائح الحلوم على صاج ساخن دون دهون زائدة وتُقدم فوق زيت الزيتون والأعشاب.',
    portion: '270 غرام',
    calories: 430,
    prepTime: '10 دقائق',
    price: 9000,
    allergens: ['الألبان'],
    image: '/images/dishes/ob-halloumi.webp',
    mealPeriod: 'breakfast',
    addons: [
      { id: 'ad-pesto', nameAr: 'بيستو ريحان', nameEn: 'Pesto', price: 1500, swatchColor: '#4D7C2B' },
      { id: 'ad-pomegranate', nameAr: 'دبس رمان', nameEn: 'Pomegranate', price: 1000, swatchColor: '#581224' }
    ]
  },
  {
    id: 'ob-6',
    categoryId: 'cat-oriental-breakfast',
    nameAr: 'فلافل ديوان المقرمشة بالطحينة',
    nameEn: 'Crispy Artisanal Falafel Platter',
    description:
      'ست قطع فلافل ذهبية محضرة من الحمص والأعشاب الخضراء، تقدم مع صلصة الطحينة والفجل الأحمر والبقدونس الطازج.',
    ingredients: ['حمص منقوع', 'كزبرة وبقدونس طازج', 'كمون وكزبرة يابسة', 'صلصة طحينة بالليمون', 'فجل وخضار موسمية'],
    preparation: 'يُفرم الحمص مع الأعشاب الطازجة ويُقلى مباشرة عند الطلب لتبقى مقرمشة من الخارج وهشة من الداخل.',
    portion: '290 غرام · 6 قطع',
    calories: 460,
    prepTime: '10 دقائق',
    price: 5500,
    allergens: ['السمسم'],
    image: '/images/dishes/ob-falafel.webp',
    mealPeriod: 'breakfast',
    addons: [
      { id: 'ad-amba', nameAr: 'عمبة عراقية', nameEn: 'Amba', price: 1000, swatchColor: '#D99B1E' },
      { id: 'ad-pickles', nameAr: 'مخلل مشكل', nameEn: 'Pickles', price: 1000, swatchColor: '#8CA353' }
    ]
  },
  {
    id: 'ob-7',
    categoryId: 'cat-oriental-breakfast',
    nameAr: 'لبنة بالزعتر وحب الرمان',
    nameEn: 'Strained Labneh & Zaatar Bowl',
    description:
      'لبنة بلدية مصفاة بقوام كريمي متماسك تعلوها خلطة الزعتر الشامي وحبوب الرمان الطازجة وزيت الزيتون البكر.',
    ingredients: ['لبنة مصفاة طازجة', 'زعتر شامي بالسمسم', 'حب رمان طازج', 'زيت زيتون بكر', 'خبز محمص'],
    preparation: 'تُفرد اللبنة الباردة بشكل دائري وتُزين بالزعتر والسمسم وزيت الزيتون قبل التقديم مباشرة.',
    portion: '240 غرام',
    calories: 310,
    prepTime: '6 دقائق',
    price: 6000,
    allergens: ['الألبان', 'السمسم', 'الجلوتين'],
    image: '/images/dishes/ob-labneh-zaatar.webp',
    mealPeriod: 'breakfast'
  },
  {
    id: 'ob-8',
    categoryId: 'cat-oriental-breakfast',
    nameAr: 'مينيمين تركي بالطماطم والفلفل',
    nameEn: 'Turkish Copper-Pan Menemen',
    description:
      'بيض مخفوق على الطريقة التركية التقليدية في مقلاة نحاسية مع الفلفل الأخضر والطماطم الطازجة والأعشاب.',
    ingredients: ['بيض طازج مخفوق', 'طماطم مقشرة مفرومة', 'فلفل أخضر حلو', 'زبدة طبيعية', 'بقدونس وفلفل أسود'],
    preparation: 'يُشوح الفلفل والطماطم بالزبدة في المقلاة النحاسية ثم يُضاف البيض ويُحرك برفق ليظل طرياً.',
    portion: '330 غرام',
    calories: 390,
    prepTime: '12 دقيقة',
    price: 8000,
    allergens: ['البيض', 'الألبان'],
    image: '/images/dishes/ob-menemen.webp',
    mealPeriod: 'breakfast'
  },

  /* ========================================================================
     2. الفطور الغربي (Western Breakfast — 8 أطباق)
     ======================================================================== */
  {
    id: 'wb-1',
    categoryId: 'cat-western-breakfast',
    nameAr: 'بيض بنديكت بصلصة الهولانديز',
    nameEn: 'Classic Eggs Benedict',
    description:
      'بيضتان مسلوقتان برفق فوق خبز الإنجليش مافن المحمص ولحم الديك الرومي المدخن، مغطاة بصلصة الهولانديز الحريرية.',
    ingredients: ['بيضتان مسلوقتان (بوشيه)', 'صلصة هولانديز بالزبدة والليمون', 'إنجليش مافن محمص', 'ديك رومي مدخن', 'ثوم معمر وبابريكا'],
    preparation: 'يُسلق البيض في ماء هادئ وتُخفق صلصة الهولانديز طازجة على حمام مائي دافئ وتُسكب فور التقديم.',
    portion: '320 غرام',
    calories: 510,
    prepTime: '15 دقيقة',
    price: 11500,
    allergens: ['البيض', 'الألبان', 'الجلوتين'],
    image: '/images/dishes/wb-eggs-benedict.webp',
    featured: true,
    signatureTag: 'الأكثر طلباً',
    mealPeriod: 'breakfast',
    addons: [
      { id: 'ad-hollandaise', nameAr: 'هولانديز إضافي', nameEn: 'Hollandaise', price: 2000, swatchColor: '#F5D061' },
      { id: 'ad-avocado-slice', nameAr: 'شرائح أفوكادو', nameEn: 'Avocado', price: 2500, swatchColor: '#78A842' }
    ]
  },
  {
    id: 'wb-2',
    categoryId: 'cat-western-breakfast',
    nameAr: 'بانكيك التوت البري وشراب القيقب',
    nameEn: 'Wild Berry Buttermilk Pancakes',
    description:
      'ثلاث طبقات من البانكيك الهش باللبن الرائب، تقدم مع التوت الأزرق والفراولة الطازجة وشراب القيقب الكندي الدافئ.',
    ingredients: ['دقيق فاخر ولبن رائب', 'توت أزرق وفراولة طازجة', 'شراب القيقب النقي', 'زبدة مخفوقة', 'فانيليا مدغشقر'],
    preparation: 'يُطهى الخليط على صاج بدرجة حرارة متوازنة حتى ينتفخ ويكتسب لوناً ذهبياً موحداً.',
    portion: '340 غرام · 3 قطع',
    calories: 560,
    prepTime: '14 دقيقة',
    price: 9500,
    allergens: ['الجلوتين', 'الألبان', 'البيض'],
    image: '/images/dishes/wb-berry-pancakes.webp',
    mealPeriod: 'breakfast',
    addons: [
      { id: 'ad-maple', nameAr: 'شراب قيقب', nameEn: 'Maple Syrup', price: 1500, swatchColor: '#A65418' },
      { id: 'ad-whipped', nameAr: 'كريمة مخفوقة', nameEn: 'Whipped Cream', price: 1500, swatchColor: '#FDFBF7' }
    ]
  },
  {
    id: 'wb-3',
    categoryId: 'cat-western-breakfast',
    nameAr: 'توست الأفوكادو والبيض المسلوق',
    nameEn: 'Avocado Sourdough & Poached Egg',
    description:
      'شريحة خبز الساوردو المحمص بالزبدة تعلوها طبقة من الأفوكادو المهروس بالليمون وبيضة مسلوقة وبراعم الأعشاب.',
    ingredients: ['خبز ساوردو مخمر طبيعياً', 'أفوكادو هاس ناضج', 'بيضة بوشيه', 'براعم خضراء', 'رقائق فلفل أحمر وليمون'],
    preparation: 'يُحمص الساوردو ويُهرس الأفوكادو مع عصير الليمون وملح البحر وتُوضع فوقه البيضة الساخنة.',
    portion: '290 غرام',
    calories: 420,
    prepTime: '12 دقيقة',
    price: 10500,
    allergens: ['الجلوتين', 'البيض'],
    image: '/images/dishes/wb-avocado-toast.webp',
    mealPeriod: 'breakfast'
  },
  {
    id: 'wb-4',
    categoryId: 'cat-western-breakfast',
    nameAr: 'فرنش توست بريوش بالتوت',
    nameEn: 'Caramelized Berry Brioche Toast',
    description:
      'خبز بريوش سميك منقوع بمزيج الفانيليا والقرفة ومقلي بالزبدة، يُقدم مع كريمة الماسكاربوني والتوت المكرمل.',
    ingredients: ['خبز بريوش فرنسي', 'جبنة ماسكاربوني كريمية', 'كومبوت التوت البري', 'قرفة وفانيليا', 'سكر ناعم'],
    preparation: 'يُغمس البريوش في مزيج البيض والكريمة ويُحمر بالزبدة حتى تتكرمل أطرافه.',
    portion: '310 غرام',
    calories: 610,
    prepTime: '14 دقيقة',
    price: 10000,
    allergens: ['الجلوتين', 'الألبان', 'البيض'],
    image: '/images/dishes/wb-french-toast.webp',
    mealPeriod: 'breakfast'
  },
  {
    id: 'wb-5',
    categoryId: 'cat-western-breakfast',
    nameAr: 'فطور ديوان القاري المتكامل',
    nameEn: 'Grand Continental Breakfast',
    description:
      'طبق فطور متكامل يضم بيضتين عيون، شرائح لحم بقري مقدد مقرمش، نقانق مشوية، فطر سوتيه وطماطم مشوية.',
    ingredients: ['بيض طازج عيون', 'بيكون بقري مدخن', 'نقانق مشوية', 'فطر طازج سوتيه', 'طماطم كرزية مشوية على الغصن'],
    preparation: 'يُحضر كل مكون على حدة بالزبدة والأعشاب ويُرتب ساخناً في طبق واسع.',
    portion: '450 غرام',
    calories: 680,
    prepTime: '16 دقيقة',
    price: 14500,
    allergens: ['البيض', 'الألبان', 'الجلوتين'],
    image: '/images/dishes/wb-continental.webp',
    mealPeriod: 'breakfast'
  },
  {
    id: 'wb-6',
    categoryId: 'cat-western-breakfast',
    nameAr: 'وافل بلجيكي بالشوكولاتة الداكنة',
    nameEn: 'Dark Chocolate Belgian Waffle',
    description:
      'وافل بلجيكي ذهبي مقرمش من الخارج وهش من الداخل، مزين بصلصة الشوكولاتة الداكنة وتوت العليق والكريمة.',
    ingredients: ['عجينة وافل بلجيكية', 'شوكولاتة داكنة 70%', 'توت العليق الطازج', 'كريمة مخفوقة طبيعية'],
    preparation: 'يُخبز في قالب الوافل العميق فور الطلب لضمان قرمشة الحواف.',
    portion: '295 غرام',
    calories: 580,
    prepTime: '12 دقيقة',
    price: 9000,
    allergens: ['الجلوتين', 'الألبان', 'البيض'],
    image: '/images/dishes/wb-belgian-waffle.webp',
    mealPeriod: 'breakfast'
  },
  {
    id: 'wb-7',
    categoryId: 'cat-western-breakfast',
    nameAr: 'بيغل السلمون المدخن والكابر',
    nameEn: 'Smoked Salmon Cream Cheese Bagel',
    description:
      'خبز بيغل محمص مدهون بالجبنة الكريمية بالأعشاب، شرائح السلمون النرويجي المدخن، البصل الأحمر، الكابر والشبت.',
    ingredients: ['خبز بيغل طازج', 'سلمون نرويجي مدخن', 'جبنة كريمية', 'كابر وبصل أحمر', 'شبت طازج'],
    preparation: 'يُحمص البيغل وتُفرد الجبنة الكريمية وتُصف شرائح السلمون الطازجة فوقها.',
    portion: '260 غرام',
    calories: 440,
    prepTime: '9 دقائق',
    price: 12500,
    allergens: ['الأسماك', 'الجلوتين', 'الألبان', 'السمسم'],
    image: '/images/dishes/wb-salmon-bagel.webp',
    mealPeriod: 'breakfast'
  },
  {
    id: 'wb-8',
    categoryId: 'cat-western-breakfast',
    nameAr: 'بارفيه الزبادي اليوناني والغرانولا',
    nameEn: 'Greek Yogurt & Berry Granola Bowl',
    description:
      'وعاء زبادي يوناني كريمي قليل الدسم مع غرانولا الشوفان المحمصة بالعسل، شرائح الكيوي، والتوت البري الطازج.',
    ingredients: ['زبادي يوناني طبيعي', 'غرانولا محمصة بالمكسرات', 'عسل زهر البرتقال', 'كيوي وتوت أحمر وأزرق'],
    preparation: 'يُبرد الزبادي ويُقدم مع طبقة الغرانولا المقرمشة والفواكه المقطعة طازجاً.',
    portion: '310 غرام',
    calories: 350,
    prepTime: '7 دقائق',
    price: 8000,
    allergens: ['الألبان', 'المكسرات'],
    image: '/images/dishes/wb-yogurt-parfait.webp',
    mealPeriod: 'breakfast'
  },

  /* ========================================================================
     3. المطبخ العراقي والخليجي (Iraqi & Gulf Cuisine — 9 أطباق)
     ======================================================================== */
  {
    id: 'ig-1',
    categoryId: 'cat-iraqi-gulf',
    nameAr: 'مسكوف دجلة المشوي على الحطب',
    nameEn: 'Traditional Iraqi Masgouf Carp',
    description:
      'سمك شط العرب الطازج مشوي على نار الحطب بالطريقة البغدادية الأصيلة مع تتبيلة الليمون والسماق والطماطم المشوية.',
    ingredients: ['سمك كارب طازج', 'ملح بحري وتمر هندي', 'سماق وبصل أحمر', 'طماطم مشوية على الفحم', 'ليمون وبقدونس وخبز تنور'],
    preparation: 'يُفتح السمك من الظهر ويُشوى ببطء مقابل جمر حطب الصفصاف حتى يتحمر الجلد ويتشرب النكهة المدخنة.',
    portion: '950 غرام',
    calories: 820,
    prepTime: '35 دقيقة',
    price: 26000,
    allergens: ['الأسماك', 'الجلوتين'],
    image: '/images/dishes/ig-masgouf.webp',
    featured: true,
    signatureTag: 'طبق عراقي فاخر',
    mealPeriod: 'main',
    addons: [
      { id: 'ad-tamarind', nameAr: 'صلصة تمر هندي', nameEn: 'Tamarind', price: 1500, swatchColor: '#5C2E1B' },
      { id: 'ad-amba-masgouf', nameAr: 'عمبة حارة', nameEn: 'Spicy Amba', price: 1000, swatchColor: '#D99B1E' }
    ]
  },
  {
    id: 'ig-2',
    categoryId: 'cat-iraqi-gulf',
    nameAr: 'قوزي لحم عراقي بالزعفران والمكسرات',
    nameEn: 'Iraqi Saffron Lamb Quzi',
    description:
      'موزة لحم غنم مطهوة ببطء 5 ساعات حتى الذوبان، تُقدم فوق أرز بسمتي بالزعفران والهيل والزبيب واللوز المحمص.',
    ingredients: ['موزة غنم طازجة', 'أرز بسمتي هندي معتّق', 'زعفران وهيل وقرفة', 'لوز محمص وزبيب ذهبي', 'مرق اللحم المتبل'],
    preparation: 'تُتبل الموزة بالهيل وورق الغار وتُشوى في الفرن المغطى حتى تصبح فائقة الطراوة.',
    portion: '580 غرام',
    calories: 910,
    prepTime: '22 دقيقة',
    price: 22000,
    allergens: ['المكسرات'],
    image: '/images/dishes/ig-quzi.webp',
    featured: true,
    mealPeriod: 'main',
    addons: [
      { id: 'ad-raita', nameAr: 'لبن بالخيار', nameEn: 'Yogurt Raita', price: 1500, swatchColor: '#EFF2EE' },
      { id: 'ad-marag', nameAr: 'مرق فاصوليا/بامية', nameEn: 'Stew Side', price: 2500, swatchColor: '#B53827' }
    ]
  },
  {
    id: 'ig-3',
    categoryId: 'cat-iraqi-gulf',
    nameAr: 'دولمة بغدادية بدبس الرمان',
    nameEn: 'Baghdad Pomegranate Dolma',
    description:
      'تشكيلة ورق عنب وبصل وكوسا محشوة بالأرز واللحم المفروم والأعشاب، مطهوة بدبس الرمان واللومي الأسود.',
    ingredients: ['ورق عنب طري وبصل وكوسا', 'لحم غنم مفروم', 'أرز قصير الحبة', 'دبس رمان أصلي ولومي', 'شبت ونعناع وثوم'],
    preparation: 'تُلف المكونات يدوياً وتُطهى على نار هادئة جداً مع عصير الليمون ودبس الرمان.',
    portion: '480 غرام',
    calories: 640,
    prepTime: '18 دقيقة',
    price: 15500,
    allergens: [],
    image: '/images/dishes/ig-dolma.webp',
    mealPeriod: 'main'
  },
  {
    id: 'ig-4',
    categoryId: 'cat-iraqi-gulf',
    nameAr: 'كبسة دجاج خليجية بالبهارات السبعة',
    nameEn: 'Aromatic Gulf Chicken Kabsa',
    description:
      'نصف دجاجة محمرة بتتبيلة الكبسة الخليجية مع الأرز البسمتي المتبل باللومي والقرنفل والصنوبر المحمص.',
    ingredients: ['دجاج طازج متبل', 'أرز بسمتي فاخر', 'بهارات كبسة خليجية', 'صنوبر ولوز محمص', 'طماطم وبصل مكرمل'],
    preparation: 'يُطهى الأرز في مرق الدجاج الغني بالتوابل الصحيحة ثم يُحمر الدجاج في الفرن.',
    portion: '540 غرام',
    calories: 780,
    prepTime: '18 دقيقة',
    price: 14500,
    allergens: ['المكسرات'],
    image: '/images/dishes/ig-chicken-kabsa.webp',
    mealPeriod: 'main'
  },
  {
    id: 'ig-5',
    categoryId: 'cat-iraqi-gulf',
    nameAr: 'مندي لحم مدخن مع صلصة الدقوس',
    nameEn: 'Smoked Lamb Mandi & Dakos',
    description:
      'لحم غنم مطهو على الحطب داخل حفرة المندي مع أرز الزعفران ثنائي اللون، يُقدم مع صلصة الدقوس الطازجة.',
    ingredients: ['لحم غنم مدخن', 'أرز بسمتي بالزعفران', 'صلصة دقوس بالطماطم والفلفل', 'هيل وقرنفل وورق غار'],
    preparation: 'يُبخر اللحم والأرز على الفحم ببطء ليكتسب نكهة التدخين الخليجية المميزة.',
    portion: '560 غرام',
    calories: 860,
    prepTime: '20 دقيقة',
    price: 21000,
    allergens: [],
    image: '/images/dishes/ig-lamb-mandi.webp',
    mealPeriod: 'main'
  },
  {
    id: 'ig-6',
    categoryId: 'cat-iraqi-gulf',
    nameAr: 'تشريب لحم باللومي البصري والحمص',
    nameEn: 'Iraqi Lamb Tashreeb Stew',
    description:
      'يخنة لحم الغنم العراقية الأصيلة باللومي البصري والحمص والبطاطا فوق رقاق الخبز العراقي المشبع بالمرق.',
    ingredients: ['قطع لحم غنم بالعظم', 'حمص مسلوق', 'لومي بصري مجفف', 'خبز تنور عراقي', 'ثوم وكركم وبهارات'],
    preparation: 'يُسلق اللحم مع البهارات واللومي لساعات ثم يُسكب المرق الساخن فوق الخبز المقطع.',
    portion: '600 غرام',
    calories: 790,
    prepTime: '16 دقيقة',
    price: 17500,
    allergens: ['الجلوتين'],
    image: '/images/dishes/ig-tashreeb.webp',
    mealPeriod: 'main'
  },
  {
    id: 'ig-7',
    categoryId: 'cat-iraqi-gulf',
    nameAr: 'مجبوس روبيان خليجي بالزعفران',
    nameEn: 'Gulf Jumbo Shrimp Machboos',
    description:
      'روبيان جامبو مشوح بالزبدة والبصل المكرمل واللومي فوق أرز مجبوس خليجي عطري غني بالزعفران والكزبرة.',
    ingredients: ['روبيان جامبو طازج', 'أرز بسمتي ذهبي', 'بصل مكرمل وكزبرة', 'زعفران ولومي أسود', 'بهارات بحرية'],
    preparation: 'يُشوح الروبيان مع البصل والثوم والتوابل ثم يُطبق فوق أرز المجبوس الساخن.',
    portion: '490 غرام',
    calories: 710,
    prepTime: '18 دقيقة',
    price: 20500,
    allergens: ['القشريات'],
    image: '/images/dishes/ig-shrimp-machboos.webp',
    mealPeriod: 'main'
  },
  {
    id: 'ig-8',
    categoryId: 'cat-iraqi-gulf',
    nameAr: 'تبسي باذنجان عراقي بالفرن',
    nameEn: 'Baked Iraqi Tepsi Baytinjian',
    description:
      'صينية باذنجان مشوي وكرات لحم متبلة مع حلقات الطماطم والفلفل المشوي في صلصة طماطم ودبس رمان غنية.',
    ingredients: ['باذنجان مقلي ومشوي', 'كفتة لحم بقري وغنم', 'طماطم وفلفل رومي', 'صلصة طماطم ودبس رمان'],
    preparation: 'تُرص الطبقات في طبق خزفي وتُخبز في الفرن حتى تتسبك الصلصة وتحمر الأطراف.',
    portion: '470 غرام',
    calories: 650,
    prepTime: '20 دقيقة',
    price: 15000,
    allergens: [],
    image: '/images/dishes/ig-tepsi.webp',
    mealPeriod: 'main'
  },
  {
    id: 'ig-9',
    categoryId: 'cat-iraqi-gulf',
    nameAr: 'برياني لحم غنم بالبصل المقرمش',
    nameEn: 'Royal Mutton Saffron Biryani',
    description:
      'طبقات أرز البسمتي المعطر بماء الورد والزعفران مع قطع لحم الغنم الطرية والنعناع والبصل المقلي ولبن الرايتا.',
    ingredients: ['لحم غنم طري', 'أرز بسمتي طويل الحبة', 'نعناع وكزبرة وبصل مقرمش', 'لبن رايتا بالخيار', 'زعفران وهيل'],
    preparation: 'يُطهى اللحم بالتوابل ثم يُدمج مع الأرز على البخار (دم) لتمتزج الروائح.',
    portion: '540 غرام',
    calories: 830,
    prepTime: '20 دقيقة',
    price: 19000,
    allergens: ['الألبان'],
    image: '/images/dishes/ig-mutton-biryani.webp',
    mealPeriod: 'main'
  },

  /* ========================================================================
     4. المطبخ التركي والشامي (Turkish & Levantine — 9 أطباق)
     ======================================================================== */
  {
    id: 'tl-1',
    categoryId: 'cat-turkish-levantine',
    nameAr: 'كباب أضنة تركي بالبرغل والسماق',
    nameEn: 'Turkish Adana Kebab Platter',
    description:
      'أسياخ لحم الغنم المفروم يدوياً بالسكين على الطريقة التركية مع الفلفل الأحمر الحلبي، يُقدم مع البرغل وسلطة السماق.',
    ingredients: ['لحم غنم مفروم بالسكين', 'فلفل حلبي أحمر', 'برغل بالطماطم والزبدة', 'بصل بالسماق وبقدونس', 'فلفل أخضر مشوي'],
    preparation: 'يُشك اللحم على أسياخ عريضة ويُشوى فوق الفحم المتوهج مع خبز اللافاش الدافئ.',
    portion: '420 غرام',
    calories: 690,
    prepTime: '18 دقيقة',
    price: 16500,
    allergens: ['الجلوتين'],
    image: '/images/dishes/tl-adana-kebab.webp',
    featured: true,
    mealPeriod: 'main'
  },
  {
    id: 'tl-2',
    categoryId: 'cat-turkish-levantine',
    nameAr: 'إسكندر كباب بالزبدة واللبن',
    nameEn: 'Authentic Turkish Iskender Kebab',
    description:
      'شرائح الدونر المشوية الرقيقة فوق مكعبات خبز البيدا المحمص، مغطاة بصلصة الطماطم والزبدة المذابة والزبادي التركي.',
    ingredients: ['شرائح لحم دونر متبلة', 'خبز بيدا تركي', 'صلصة طماطم طازجة', 'زبدة ذائبة ساخنة', 'لبن زبادي تركي كثيف'],
    preparation: 'تُرتب شرائح الدونر الساخنة فوق الخبز وتُسكب فوقها الزبدة الفوارة وصلصة الطماطم.',
    portion: '450 غرام',
    calories: 760,
    prepTime: '16 دقيقة',
    price: 17500,
    allergens: ['الجلوتين', 'الألبان'],
    image: '/images/dishes/tl-iskender.webp',
    mealPeriod: 'main'
  },
  {
    id: 'tl-3',
    categoryId: 'cat-turkish-levantine',
    nameAr: 'بيدا تركية باللحم المفروم والأعشاب',
    nameEn: 'Stone-Baked Turkish Kıyma Pide',
    description:
      'فطيرة تركية مخبوزة في الفرن الحجري بشكل قارب محشوة باللحم المفروم المتبل والطماطم والفلفل والبقدونس.',
    ingredients: ['عجينة بيدا هشة', 'لحم بقري وغنم مفروم', 'طماطم وفلفل ملون', 'بقدونس وليمون طازج'],
    preparation: 'تُمد العجينة على شكل قارب وتُخبز في فرن الحطب على حرارة عالية حتى تقرمش أطرافها.',
    portion: '380 غرام',
    calories: 620,
    prepTime: '15 دقيقة',
    price: 13000,
    allergens: ['الجلوتين'],
    image: '/images/dishes/tl-pide.webp',
    mealPeriod: 'main'
  },
  {
    id: 'tl-4',
    categoryId: 'cat-turkish-levantine',
    nameAr: 'مشاوي ديوان الشامية المشكلة',
    nameEn: 'Grand Levantine Mixed Grill',
    description:
      'تشكيلة فاخرة من شيش طاووق الدجاج وتكة اللحم المشوية على الفحم مع الطماطم والفلفل المشوي وبصل السماق.',
    ingredients: ['تكة لحم غنم طرية', 'شيش طاووق بالثوم والليمون', 'طماطم وفلفل حار مشوي', 'بصل بالسماق وبقدونس'],
    preparation: 'تُنقع القطع لمدة 12 ساعة بالتتبيلة الشامية وتُشوى على فحم البلوط.',
    portion: '480 غرام',
    calories: 720,
    prepTime: '22 دقيقة',
    price: 19500,
    allergens: ['الألبان'],
    image: '/images/dishes/tl-mixed-grill.webp',
    mealPeriod: 'main'
  },
  {
    id: 'tl-5',
    categoryId: 'cat-turkish-levantine',
    nameAr: 'فتة حمص شامية بالصنوبر واللبن',
    nameEn: 'Levantine Pine Nut Fatteh',
    description:
      'طبقات الخبز الشامي المقرمش والحمص الدافئ، مغطاة بصلصة اللبن بالثوم والطحينة ومزينة بالصنوبر المقلي بالسمن.',
    ingredients: ['حمص مسلوق دافئ', 'خبز عربي محمص', 'زبادي بالثوم والطحينة', 'صنوبر محمص بالسمن العربي', 'بقدونس وبابريكا'],
    preparation: 'تُجمع الطبقات ساخنة ويُسكب فوقها الصنوبر المقلي لحظة التقديم ليصدر طشة شهية.',
    portion: '360 غرام',
    calories: 570,
    prepTime: '12 دقيقة',
    price: 10500,
    allergens: ['الألبان', 'السمسم', 'الجلوتين', 'المكسرات'],
    image: '/images/dishes/tl-fatteh.webp',
    mealPeriod: 'main'
  },
  {
    id: 'tl-6',
    categoryId: 'cat-turkish-levantine',
    nameAr: 'كبة مقلية بالصنوبر والرمان',
    nameEn: 'Golden Fried Stuffed Kibbeh',
    description:
      'ست حبات كبة برغل مقرمشة محشوة باللحم المفروم والبصل المكرمل والصنوبر المحمص، تقدم مع الرمان والنعناع.',
    ingredients: ['برغل ناعم ولحم هبرة', 'لحم مفروم وبصل مكرمل', 'صنوبر محمص وبهارات سبعة', 'رمان وبقدونس'],
    preparation: 'تُشكل الأقراص يدوياً برقة وتُقلى حتى تكتسب قشرة ذهبية مقرمشة.',
    portion: '320 غرام · 6 قطع',
    calories: 590,
    prepTime: '14 دقيقة',
    price: 11000,
    allergens: ['الجلوتين', 'المكسرات'],
    image: '/images/dishes/tl-kibbeh.webp',
    mealPeriod: 'main'
  },
  {
    id: 'tl-7',
    categoryId: 'cat-turkish-levantine',
    nameAr: 'ريش غنم مشوية بإكليل الجبل',
    nameEn: 'Rosemary Grilled Lamb Chops',
    description:
      'أربع قطع ريش غنم طرية متبلة بالثوم وإكليل الجبل وزيت الزيتون، مشوية على اللهب مع خضار موسمية مشوية.',
    ingredients: ['ريش غنم بلدي', 'إكليل الجبل وثوم طازج', 'جزر ملون وكوسا مشوية', 'زيت زيتون وملح بحري'],
    preparation: 'تُشوى الريش على نار عالية لحفظ العصارة ثم تُترك لترتاح دقيقتين قبل التقديم.',
    portion: '410 غرام',
    calories: 710,
    prepTime: '20 دقيقة',
    price: 23000,
    allergens: [],
    image: '/images/dishes/tl-lamb-chops.webp',
    mealPeriod: 'main'
  },
  {
    id: 'tl-8',
    categoryId: 'cat-turkish-levantine',
    nameAr: 'مناقيش زعتر وسمسم على الصاج',
    nameEn: 'Stone-Oven Zaatar Manakish',
    description:
      'عجينة مخبوزة طازجة مدهونة بخليط الزعتر البري والسمسم المحمص وزيت الزيتون البكر ومقطعة إلى مثلثات دافئة.',
    ingredients: ['عجينة مخمرة طازجة', 'زعتر بري بالسمسم', 'زيت زيتون بكر'],
    preparation: 'تُفرد العجينة يدوياً وتُخبز في الفرن الحجري الساخن لمدة 4 دقائق.',
    portion: '250 غرام',
    calories: 440,
    prepTime: '9 دقائق',
    price: 5000,
    allergens: ['الجلوتين', 'السمسم'],
    image: '/images/dishes/tl-manakish-zaatar.webp',
    mealPeriod: 'breakfast'
  },
  {
    id: 'tl-9',
    categoryId: 'cat-turkish-levantine',
    nameAr: 'شاورما دجاج صاج شامية',
    nameEn: 'Levantine Saj Chicken Shawarma',
    description:
      'شرائح دجاج متبلة ومشوية على السيخ الدوار، ملفوفة في خبز الصاج المحمص مع صوص الثومية والمخلل والبطاطا.',
    ingredients: ['صدر وفخذ دجاج متبل', 'خبز صاج رقيق', 'كريمة ثوم شامية', 'مخلل خيار وبطاطا مقرمشة'],
    preparation: 'تُحمص اللفة على الصاج بدهن التتبيلة حتى تصبح مقرمشة وتُقدم ساخنة.',
    portion: '330 غرام',
    calories: 560,
    prepTime: '12 دقيقة',
    price: 7500,
    allergens: ['الجلوتين', 'البيض'],
    image: '/images/dishes/wrap-shawarma.webp',
    mealPeriod: 'main'
  },

  /* ========================================================================
     5. المطبخ الإيطالي (Italian Cuisine — 8 أطباق)
     ======================================================================== */
  {
    id: 'it-1',
    categoryId: 'cat-italian',
    nameAr: 'فيتوتشيني ألفريدو بالدجاج والبارميزان',
    nameEn: 'Chicken Fettuccine Alfredo',
    description:
      'باستا فيتوتشيني إيطالية مغلفة بصلصة الكريمة وجبنة البارميجيانو ريجيانو المعتقة مع شرائح الدجاج المشوي.',
    ingredients: ['باستا فيتوتشيني طازجة', 'صدور دجاج مشوية', 'كريمة طهي وجبنة بارميزان', 'ثوم وبقدونس وفلفل أسود'],
    preparation: 'تُسلق الباستا أل دينتي ثم تُقلب في مقلاة الكريمة والزبدة وماء السلق لتكوين صلصة لامعة.',
    portion: '390 غرام',
    calories: 740,
    prepTime: '16 دقيقة',
    price: 14500,
    allergens: ['الجلوتين', 'الألبان', 'البيض'],
    image: '/images/dishes/it-fettuccine-alfredo.webp',
    featured: true,
    mealPeriod: 'main'
  },
  {
    id: 'it-2',
    categoryId: 'cat-italian',
    nameAr: 'لازانيا بولونيز بالفرن',
    nameEn: 'Classic Beef Lasagna al Forno',
    description:
      'طبقات باستا اللازانيا مع صلصة اللحم البقري المطهو ببطء وصلصة البشاميل الكريمية والموزاريلا الذائبة بالفرن.',
    ingredients: ['شرائح لازانيا إيطالية', 'صلصة راغو لحم بقري', 'صلصة بشاميل بجوزة الطيب', 'موزاريلا وبارميزان وريحان'],
    preparation: 'تُخبز في طبق خزفي بالفرن لمدة 25 دقيقة حتى تتحمر الجبنة وتتماسك الطبقات.',
    portion: '430 غرام',
    calories: 790,
    prepTime: '20 دقيقة',
    price: 15500,
    allergens: ['الجلوتين', 'الألبان', 'البيض'],
    image: '/images/dishes/it-lasagna.webp',
    mealPeriod: 'main'
  },
  {
    id: 'it-3',
    categoryId: 'cat-italian',
    nameAr: 'ريزوتو الفطر البري والكمأة السوداء',
    nameEn: 'Black Truffle & Wild Mushroom Risotto',
    description:
      'أرز أربوريو الإيطالي مطهو بمرق الفطر ومعجون الكمأة السوداء الفاخر مع فطر البورتوبيللو وجبنة البارميزان والزعتر.',
    ingredients: ['أرز أربوريو إيطالي', 'فطر بري وبورتوبيللو', 'معجون وزيت الكمأة السوداء', 'بارميزان معتّق وزعتر بري'],
    preparation: 'يُضاف المرق الساخن مغرفة تلو الأخرى مع التحريك المستمر لاستخلاص قوام كريمي غني.',
    portion: '360 غرام',
    calories: 610,
    prepTime: '22 دقيقة',
    price: 16500,
    allergens: ['الألبان'],
    image: '/images/dishes/it-truffle-risotto.webp',
    signatureTag: 'توصية الشيف',
    mealPeriod: 'main'
  },
  {
    id: 'it-4',
    categoryId: 'cat-italian',
    nameAr: 'بيتزا مارغريتا نابوليتانا',
    nameEn: 'Pizza Margherita Napoletana',
    description:
      'عجينة مخمرة 48 ساعة ومخبوزة على الحطب مع صلصة سان مارزانو الإيطالية وموزاريلا الفريسكو وأوراق الريحان.',
    ingredients: ['عجينة نابولية مخمرة 48 ساعة', 'صلصة طماطم سان مارزانو', 'جبنة موزاريلا طازجة', 'ريحان إيطالي وزيت زيتون'],
    preparation: 'تُخبز في فرن الحطب على حرارة 450 درجة مئوية لمدة 90 ثانية.',
    portion: '380 غرام · 30 سم',
    calories: 720,
    prepTime: '14 دقيقة',
    price: 12500,
    allergens: ['الجلوتين', 'الألبان'],
    image: '/images/dishes/pizza-margherita.webp',
    mealPeriod: 'main'
  },
  {
    id: 'it-5',
    categoryId: 'cat-italian',
    nameAr: 'بيتزا بيبروني كلاسيك',
    nameEn: 'Crispy Beef Pepperoni Pizza',
    description:
      'شرائح البيبروني البقري المقرمشة فوق طبقة غنية من الموزاريلا الذائبة وصلصة الطماطم بالأوريغانو.',
    ingredients: ['عجينة إيطالية مقرمشة', 'بيبروني بقري فاخر', 'جبنة موزاريلا', 'صلصة طماطم وأوريغانو'],
    preparation: 'تُخبز على حجر الفرن الساخن حتى تتحمر حواف البيبروني وتذوب الجبنة.',
    portion: '410 غرام · 30 سم',
    calories: 860,
    prepTime: '14 دقيقة',
    price: 14500,
    allergens: ['الجلوتين', 'الألبان'],
    image: '/images/dishes/pizza-pepperoni.webp',
    mealPeriod: 'main'
  },
  {
    id: 'it-6',
    categoryId: 'cat-italian',
    nameAr: 'بيتزا دجاج ألفريدو البيضاء',
    nameEn: 'White Chicken Alfredo Pizza',
    description:
      'بيتزا بالصلصة البيضاء الغنية بالبارميزان والثوم مع شرائح الدجاج المشوي والفطر الطازج والأعشاب الإيطالية.',
    ingredients: ['صلصة ألفريدو كريمية', 'دجاج مشوي متبل', 'فطر أبيض طازج', 'موزاريلا وبارميزان'],
    preparation: 'تُخبز في الفرن الحجري وتُزين برشة بارميزان مبشور فور خروجها.',
    portion: '420 غرام · 30 سم',
    calories: 890,
    prepTime: '15 دقيقة',
    price: 15000,
    allergens: ['الجلوتين', 'الألبان'],
    image: '/images/dishes/pizza-alfredo.webp',
    mealPeriod: 'main'
  },
  {
    id: 'it-7',
    categoryId: 'cat-italian',
    nameAr: 'بيتزا باربكيو تشيكن المدخنة',
    nameEn: 'Wood-Fired BBQ Chicken Pizza',
    description:
      'قطع الدجاج المشوي بصلصة الباربكيو المدخنة مع البصل الأحمر والفلفل الملون ومزيج الموزاريلا والشيدر.',
    ingredients: ['دجاج مشوي بالباربكيو', 'بصل أحمر وفلفل ألوان', 'موزاريلا وشيدر', 'صلصة باربكيو مدخنة'],
    preparation: 'تُخبز على الحجر الساخن وتُنهى بخطوط من صلصة الباربكيو والكزبرة.',
    portion: '420 غرام · 30 سم',
    calories: 870,
    prepTime: '15 دقيقة',
    price: 15000,
    allergens: ['الجلوتين', 'الألبان'],
    image: '/images/dishes/pizza-bbq.webp',
    mealPeriod: 'main'
  },
  {
    id: 'it-8',
    categoryId: 'cat-italian',
    nameAr: 'بيتزا ديوان سوبريم الإيطالية',
    nameEn: 'Diwan Supreme Wood-Fired Pizza',
    description:
      'تشكيلة غنية من البيبروني واللحم المتبل والفطر الطازج والزيتون الأسود والفلفل الرومي على عجينة نابولية هشة.',
    ingredients: ['لحم متبل وبيبروني', 'فطر طازج وزيتون أسود', 'فلفل أخضر وبصل', 'موزاريلا وصلصة طماطم'],
    preparation: 'تُخبز في فرن الحطب وتُقدم ساخنة مع زيت الفلفل أو الثوم اختيارياً.',
    portion: '450 غرام · 30 سم',
    calories: 920,
    prepTime: '16 دقيقة',
    price: 16500,
    allergens: ['الجلوتين', 'الألبان'],
    image: '/images/dishes/pizza-neapolitan.webp',
    mealPeriod: 'main'
  }
];
