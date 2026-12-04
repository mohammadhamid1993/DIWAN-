export type CategoryId =
  | 'cat-oriental-breakfast'
  | 'cat-western-breakfast'
  | 'cat-iraqi-gulf'
  | 'cat-turkish-levantine'
  | 'cat-italian'
  | 'cat-american'
  | 'cat-asian'
  | 'cat-appetizers-salads'
  | 'cat-desserts'
  | 'cat-drinks';

export type MealPeriod = 'all' | 'breakfast' | 'main' | 'sweets_drinks';

export interface DishAddon {
  id: string;
  nameAr: string;
  nameEn: string;
  price: number;
  swatchColor: string;
}

export interface Dish {
  id: string;
  categoryId: CategoryId | string;
  nameAr: string;
  nameEn: string;
  description: string;
  ingredients: string[];
  preparation: string;
  portion: string;
  calories: number;
  prepTime: string;
  price: number;
  allergens: string[];
  image: string;
  imageEtag?: string;
  featured?: boolean;
  signatureTag?: string;
  mealPeriod: Exclude<MealPeriod, 'all'>;
  addons?: DishAddon[];
  visible?: boolean;
  version?: number;
  updatedAt?: string;
}

export interface CategoryMeta {
  id: CategoryId | string;
  nameAr: string;
  nameEn: string;
  subtitle: string;
  mealPeriod: Exclude<MealPeriod, 'all'>;
  image?: string;
  imageEtag?: string;
  sortOrder?: number;
  version?: number;
  updatedAt?: string;
}

export interface RestaurantProfile {
  nameAr: string;
  nameEn: string;
  tagline: string;
  aboutText: string;
  phone: string;
  whatsapp: string;
  deliveryFee: number;
  instagram: string;
  address: string;
  mapUrl: string;
  workingHours: string;
  hospitalityNote: string;
  heroImage: string;
  version?: number;
  updatedAt?: string;
}

export interface MenuCatalogPayload {
  version: number;
  etag: string;
  updatedAt: string;
  restaurant: RestaurantProfile;
  categories: CategoryMeta[];
  dishes: Dish[];
}

export interface MenuDeltaPayload {
  fromVersion: number;
  version: number;
  etag: string;
  updatedAt: string;
  unchanged: boolean;
  restaurant?: RestaurantProfile;
  categories?: CategoryMeta[];
  deletedCategoryIds?: string[];
  updatedDishes: Dish[];
  deletedDishIds: string[];
}

export interface CartEntry {
  dishId: string;
  qty: number;
  selectedAddonIds: string[];
}

export type OrderType = 'dinein' | 'takeaway' | 'delivery';
export type ActiveTab = 'menu' | 'favorites' | 'cart' | 'info';
