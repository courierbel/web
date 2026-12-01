export type PackageType = 'STANDARD' | 'COMBINED';

export type PackageItem = {
  title: string;
  price: number;
  quantity: number;
  isPrepared?: boolean;
};
