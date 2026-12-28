export type AddressCoordinates = {
  latitude: number;
  longitude: number;
};

export type AddressSelection = {
  address: string;
  coordinates: AddressCoordinates;
};

export type AddressSuggest = {
  title: string;
  subtitle?: string;
  searchText: string;
  uri?: string;
  center?: AddressCoordinates;
};
