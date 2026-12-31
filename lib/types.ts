export type Item = {
  name: string;
  qty: number;
  price: number;
};

export type Invoice = {
  id: string;
  client: string;
  country: string;
  wa: string;
  email: string;
  currency: string;
  taxRate: number;
  taxName: string;
  status: string;
  due: string;
  items: Item[];
  paid: number;
  discount: number;
  shipping: number;
  payment: string;
};

export type Lang = "id" | "en";