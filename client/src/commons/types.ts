export interface IUserRegister {
  displayName: string;
  username: string;
  email: string;
  password: string;
}

export interface IResponse {
  status?: number;
  success?: boolean;
  message?: string;
  data?: object;
}

export interface IUserLogin {
  username: string;
  password: string;
}

export interface Authorities {
  authority: string;
}

export interface AuthenticatedUser {
  displayName: string;
  username: string;
  authorities: Authorities[];
}

export interface AuthenticationResponse {
  token: string;
  user: AuthenticatedUser;
}

export interface ICategory {
  id?: number;
  name: string;
}

export interface IProduct {
  id?: number;
  name: string;
  description: string;
  price: number;
  urlImage?: string;
  category?: ICategory;
}

export interface IPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface ICartItem {
  product: IProduct;
  quantity: number;
}

export interface IAddress {
  id?: number;
  zipCode: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood?: string;
  city: string;
  state: string;
}

export interface IViaCep {
  cep: string;
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean | string;
}

export interface IShipping {
  zipCode: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  value: number;
  deliveryDays: number;
}

export interface IOrderItem {
  id?: number;
  productId: number;
  productName?: string;
  quantity: number;
  price?: number;
}

export interface IOrder {
  id?: number;
  dateTime?: string;
  paymentMethod: string;
  addressId: number;
  deliveryAddress?: IAddress;
  orderItems: IOrderItem[];
  shipping?: number;
  total?: number;
}

export interface IApiError {
  status?: number;
  message?: string;
  url?: string;
  validationErrors?: Record<string, string>;
}
