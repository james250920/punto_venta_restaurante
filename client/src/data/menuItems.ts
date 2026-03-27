import { MenuItem } from '@/types/menu';

export const initialMenuItems: MenuItem[] = [
  {
    id: '1',
    name: 'Lomo Saltado',
    category: 'Main',
    price: 28.5,
    inStock: true,
    prepTime: 12,
    image:
      'https://d2xsxph8kpxj0f.cloudfront.net/310519663477650080/5NZdWgwVAXMgLMwJHtGVDn/gastroflow-menu-illustration-DVVsYjtKZcwTqD2jCJgQKF.webp',
    showInQr: true,
    availableToday: true,
    showInCarta: true,
  },
  {
    id: '2',
    name: 'Ceviche',
    category: 'Appetizer',
    price: 18,
    inStock: true,
    prepTime: 8,
    image:
      'https://d2xsxph8kpxj0f.cloudfront.net/310519663477650080/5NZdWgwVAXMgLMwJHtGVDn/gastroflow-menu-illustration-DVVsYjtKZcwTqD2jCJgQKF.webp',
    showInQr: true,
    availableToday: true,
    showInCarta: true,
  },
  {
    id: '3',
    name: 'Inca Kola',
    category: 'Drink',
    price: 3.5,
    inStock: false,
    prepTime: 1,
    image:
      'https://d2xsxph8kpxj0f.cloudfront.net/310519663477650080/5NZdWgwVAXMgLMwJHtGVDn/gastroflow-menu-illustration-DVVsYjtKZcwTqD2jCJgQKF.webp',
    showInQr: true,
    availableToday: true,
    showInCarta: true,
  },
  {
    id: '4',
    name: 'Causa Limeña',
    category: 'Appetizer',
    price: 12,
    inStock: true,
    prepTime: 6,
    image:
      'https://d2xsxph8kpxj0f.cloudfront.net/310519663477650080/5NZdWgwVAXMgLMwJHtGVDn/gastroflow-menu-illustration-DVVsYjtKZcwTqD2jCJgQKF.webp',
    showInQr: false,
    availableToday: true,
    showInCarta: true,
  },
  {
    id: '5',
    name: 'Ají de Gallina',
    category: 'Main',
    price: 22,
    inStock: true,
    prepTime: 15,
    image:
      'https://d2xsxph8kpxj0f.cloudfront.net/310519663477650080/5NZdWgwVAXMgLMwJHtGVDn/gastroflow-menu-illustration-DVVsYjtKZcwTqD2jCJgQKF.webp',
    showInQr: false,
    availableToday: true,
    showInCarta: true,
  },
];
