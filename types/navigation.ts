export type VanRecord = {
  id: string;
  driverName: string;
  vanNumber: string;
  photoUri: string;
  createdAt: string;
};

export type RootStackParamList = {
  Login: undefined;
  Home: { driverName: string };
  Capture: { driverName: string };
  History: undefined;
};