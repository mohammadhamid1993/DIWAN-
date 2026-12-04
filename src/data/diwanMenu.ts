import { CategoryMeta, Dish, RestaurantProfile } from '../types/menu';
import { DIWAN_DISHES_PART_1 } from './diwanMenuPart1';
import { DIWAN_DISHES_PART_2 } from './diwanMenuPart2';

export const DIWAN_RESTAURANT_DEFAULT: RestaurantProfile = {
  nameAr: 'ديوان',
  nameEn: 'DIWAN',
  tagline: 'تجربة طعام عالمية طوال اليوم — من الفطور الشرقي والغربي حتى أرقى أطباق العشاء',
  aboutText:
    'في مطعم ديوان نحتفي بفن الضيافة العالمية ضمن أجواء راقية تجمع بين أصالة المطبخ العراقي والشامي والتركي وأناقة المطابخ الإيطالية والأمريكية والآسيوية، مع قائمة فطور وحلويات ومشروبات مختصة محضّرة يومياً من أجود المكونات الطازجة.',
  phone: '0770 888 4500',
  whatsapp: '07726151606',
  deliveryFee: 2500,
  instagram: 'diwan.dining.iq',
  address: 'بغداد — المنصور، شارع 14 رمضان',
  mapUrl: 'https://www.openstreetmap.org/?mlat=33.3152&mlon=44.3661#map=15/33.3152/44.3661',
  workingHours: 'يومياً من 8:00 صباحاً حتى 1:00 بعد منتصف الليل (All Day Dining)',
  hospitalityNote: 'صالة عائلية فاخرة · جلسات تراس مفتوحة · خدمة توصيل مبردة وسريعة',
  heroImage: '/images/diwan-hero.webp'
};

export const DIWAN_CATEGORIES: CategoryMeta[] = [
  {
    id: 'cat-oriental-breakfast',
    nameAr: 'الفطور الشرقي',
    nameEn: 'Oriental Breakfast',
    subtitle: 'أطباق الصباح العربية والعراقية الدافئة',
    mealPeriod: 'breakfast',
    image: '/images/dishes/ob-shakshuka.webp',
    sortOrder: 1
  },
  {
    id: 'cat-western-breakfast',
    nameAr: 'الفطور الغربي',
    nameEn: 'Western Breakfast',
    subtitle: 'بنديكت، بانكيك، بريوش وساوردو',
    mealPeriod: 'breakfast',
    image: '/images/dishes/wb-eggs-benedict.webp',
    sortOrder: 2
  },
  {
    id: 'cat-iraqi-gulf',
    nameAr: 'المطبخ العراقي والخليجي',
    nameEn: 'Iraqi & Gulf',
    subtitle: 'المسكوف، القوزي، الدولمة والمجبوس',
    mealPeriod: 'main',
    image: '/images/dishes/ig-masgouf.webp',
    sortOrder: 3
  },
  {
    id: 'cat-turkish-levantine',
    nameAr: 'المطبخ التركي والشامي',
    nameEn: 'Turkish & Levantine',
    subtitle: 'أضنة كباب، إسكندر، مشاوي وفتة',
    mealPeriod: 'main',
    image: '/images/dishes/tl-adana-kebab.webp',
    sortOrder: 4
  },
  {
    id: 'cat-italian',
    nameAr: 'المطبخ الإيطالي',
    nameEn: 'Italian Kitchen',
    subtitle: 'بيتزا الحطب النابولية والباستا والريزوتو',
    mealPeriod: 'main',
    image: '/images/dishes/pizza-margherita.webp',
    sortOrder: 5
  },
  {
    id: 'cat-american',
    nameAr: 'المطبخ الأمريكي',
    nameEn: 'American Grill',
    subtitle: 'سماش واغيو برغر وفيلي ستيك',
    mealPeriod: 'main',
    image: '/images/dishes/burger-smash.webp',
    sortOrder: 6
  },
  {
    id: 'cat-asian',
    nameAr: 'المطبخ الآسيوي',
    nameEn: 'Asian Fusion',
    subtitle: 'سوشي، رامن، باد تاي وتيبانياكي',
    mealPeriod: 'main',
    image: '/images/dishes/as-sushi-platter.webp',
    sortOrder: 7
  },
  {
    id: 'cat-appetizers-salads',
    nameAr: 'المقبلات والسلطات',
    nameEn: 'Starters & Salads',
    subtitle: 'سلطات طازجة ومقبلات للمشاركة',
    mealPeriod: 'main',
    image: '/images/dishes/app-salmon-caesar.webp',
    sortOrder: 8
  },
  {
    id: 'cat-desserts',
    nameAr: 'الحلويات',
    nameEn: 'Patisserie & Sweets',
    subtitle: 'كنافة، تيراميسو، سان سيباستيان ولافا كيك',
    mealPeriod: 'sweets_drinks',
    image: '/images/dishes/des-tiramisu.webp',
    sortOrder: 9
  },
  {
    id: 'cat-drinks',
    nameAr: 'المشروبات الساخنة والباردة',
    nameEn: 'Hot & Cold Drinks',
    subtitle: 'قهوة مختصة، ماتشا، وموهيتو فاكهي',
    mealPeriod: 'sweets_drinks',
    image: '/images/dishes/drk-pomegranate-cooler.webp',
    sortOrder: 10
  }
];

export const DIWAN_DISHES: Dish[] = [...DIWAN_DISHES_PART_1, ...DIWAN_DISHES_PART_2];
