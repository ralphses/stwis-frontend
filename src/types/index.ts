export interface Product {
  id: number;
  reference: string;
  title: string;
  description?: string;
  included_items?: string;
  price: number | string;
  original_price?: number | string;
  quantity?: number;
  minimum_bidding?: number | string;
  bidding?: boolean;
  featured?: boolean;
  is_deal?: boolean;
  state?: string;
  grade?: string;
  condition?: string;
  main_image_url?: string;
  category_id?: number;
  current_rating?: number;
  views?: number;
  specifications?: string | Record<string, string>;
  category?: Category;
  sub_category?: SubCategory;
  brand?: string | { name?: string };
  images?: ProductImage[];
  reviews?: ProductReview[];
}

export interface ProductImage {
  id: number;
  product_id: number;
  image_url: string;
}

export interface ProductReview {
  id: number;
  rating: number;
  comment?: string;
  created_at: string;
  user?: {
    name: string;
  };
}

export interface Category {
  id: number;
  reference: string;
  name: string;
  description?: string;
  image_url?: string;
  products_count?: number;
  sub_categories?: SubCategory[];
}

export interface SubCategory {
  id: number;
  reference: string;
  name: string;
  product_category_id?: number;
}

export interface HeroSlide {
  id: number;
  small_heading?: string;
  primary_heading?: string;
  secondary_heading?: string;
  image_url?: string;
  button_text?: string;
  button_url?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  subtotal: number;
}

export interface User {
  id: number;
  reference: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
  status?: string;
  address?: string;
  permissions?: string[];
  password_login_enabled?: boolean;
  created_at?: string;
}

export interface PartnerRequest {
  id: string | number;
  reference: string;
  user_id?: number;
  user?: User;
  business_name: string;
  business_address: string;
  contact_name: string;
  email: string;
  phone: string;
  product_categories: string[];
  description?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
}

export interface OrderProductItem {
  id: number;
  order_id?: number;
  product_id?: number;
  quantity: number;
  amount?: number | string;
  price: number | string;
  total_price?: number | string;
  product?: Product;
}

export interface OrderShippingInfo {
  name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  state?: string;
  lga?: string;
  address?: string;
  address2?: string;
  landmark?: string;
  delivery_method?: string;
  notes?: string;
  additionalInfo?: string;
}

export interface Order {
  id: number;
  reference: string;
  order_no: string;
  user_id?: number;
  user?: User;
  description?: string;
  order_type?: string;
  order_source?: string;
  total_price: number | string;
  total_delivery_cost?: number | string;
  order_status: string;
  payment_status: string;
  payment_method?: string;
  payment_gateway?: 'opay' | '9psb' | null;
  delivery_status?: string;
  estimated_delivery_date?: string;
  delivered_at?: string;
  amount_due?: number | string;
  amount_collected?: number | string;
  delivery_payment_method?: string;
  delivery_payment_gateway?: 'opay' | '9psb' | null;
  delivery_payment_reference?: string;
  delivery_failure_reason?: string;
  delivery_assignments?: DeliveryAssignment[];
  delivery_events?: DeliveryEvent[];
  shipping_address?: string;
  delivery_method?: string;
  created_at: string;
  order_products?: OrderProductItem[];
  orderProducts?: OrderProductItem[];
  shipping?: OrderShippingInfo;
}

export interface DeliveryAssignment {
  id: number;
  delivery_person_name: string;
  delivery_person_phone: string;
  status: string;
  token_expires_at?: string;
  assigned_at?: string;
  started_at?: string;
  completed_at?: string;
  delivery_url?: string;
}

export interface DeliveryEvent {
  id: number;
  previous_status?: string;
  new_status: string;
  changed_by_type: string;
  notes?: string;
  failure_reason?: string;
  created_at: string;
}

export interface Transaction {
  id: number;
  reference: string;
  order_reference?: string;
  order_no?: string;
  user_id?: number;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  type: string;
  amount: number | string;
  fee?: number | string;
  payment_method?: string;
  status: string;
  description?: string;
  gateway_reference?: string;
  created_at: string;
}

export interface Coupon {
  id: number;
  reference: string;
  code: string;
  rate: number | string;
  available_slots: number;
  status: 'ACTIVE' | 'CANCELED' | 'INACTIVE' | 'CREATED' | string;
  created_at?: string;
  updated_at?: string;
}

export interface ReviewItem {
  id: string | number;
  reference: string;
  rating: number;
  comment: string;
  title?: string;
  name: string;
  email?: string;
  product_id?: string | number;
  product_name: string;
  product_reference?: string;
  product_image?: string;
  category?: string;
  created_at: string;
  verified_purchase?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  status?: string;
  code?: string;
  message?: string;
  data: T;
  error?: string;
}

