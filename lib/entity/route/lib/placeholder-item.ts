import type { DraftDeliveryItem } from '../model/types';

export const PLACEHOLDER_DELIVERY_ITEMS: DraftDeliveryItem[] = [
  { title: 'Посылка', price: 0, quantity: 1 },
];

export function isPlaceholderDeliveryItem(item: { title: string; price: number }): boolean {
  return item.title === 'Посылка' && item.price === 0;
}
