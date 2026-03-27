export type MenuItemCategory = 'Appetizer' | 'Main' | 'Drink' | 'Dessert';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuItemCategory;
  price: number;
  inStock: boolean;
  prepTime: number;
  image: string;
  showInQr: boolean;
  availableToday: boolean;
  showInCarta: boolean;
}
