import type { PublicUser } from '../model/types';

export function findCustomerById(
  customers: PublicUser[],
  customerId: number | null,
): PublicUser | null {
  if (customerId == null) {
    return null;
  }

  return (
    customers.find(
      (user) => user.customer?.id === customerId || user.id === customerId,
    ) ?? null
  );
}

export function formatCustomerLabel(
  customerId: number | null,
  user: PublicUser | null,
): string | null {
  if (customerId == null) {
    return null;
  }

  const title = user?.customer?.title;

  if (title) {
    return `${title} · #${customerId}`;
  }

  return `#${customerId}`;
}
