import { ApiResponse, Category, SubCategory, Coupon, HeroSlide, Order, Product, User, PartnerRequest, Transaction, ReviewItem, DeliveryAssignment, DeliveryEvent, OrderProductItem, OrderShippingInfo } from '@/types';

// Keep browser requests same-origin so the Laravel session cookie is sent
// reliably after OAuth on Safari and other browsers. Next.js proxies /api/*
// to the configured backend; server-side callers can still use the absolute URL.
const API_BASE_URL = typeof window !== 'undefined'
  ? '/api'
  : (process.env.NEXT_PUBLIC_API_URL || 'https://api.stwis.com/api');

let csrfToken: string | null = null;
let csrfRequest: Promise<string> | null = null;

class ApiClient {
  public getCartReference(): string {
    if (typeof window === 'undefined') return '';

    let ref = localStorage.getItem('stwis_cart_ref');
    if (!ref) {
      ref = `cart_${crypto.randomUUID()}`;
      localStorage.setItem('stwis_cart_ref', ref);
    }
    return ref;
  }

  private async getCsrfToken(): Promise<string> {
    if (csrfToken) return csrfToken;
    if (csrfRequest) return csrfRequest;

    csrfRequest = fetch(`${API_BASE_URL}/auth/csrf`, {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data?.data?.token) {
          throw new Error(data?.message || 'Unable to initialize security session');
        }
        const token = String(data.data.token);
        csrfToken = token;
        return token;
      })
      .finally(() => {
        csrfRequest = null;
      });

    return csrfRequest;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}, retried = false): Promise<ApiResponse<T>> {
    const method = (options.method || 'GET').toUpperCase();
    const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(method);
    if (isMutating) await this.getCsrfToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'X-Cart-Reference': this.getCartReference(),
      ...(options.headers as Record<string, string> || {}),
    };

    if (isMutating && csrfToken) headers['X-CSRF-TOKEN'] = csrfToken;

    try {
      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
        credentials: 'include',
      });

      if (res.status === 419 && isMutating && !retried) {
        csrfToken = null;
        await this.getCsrfToken();
        return this.request<T>(endpoint, options, true);
      }

      const data = await res.json().catch(() => ({}));
      
      if (!res.ok) {
        return {
          success: false,
          message: data.message || 'Request failed',
          data: data as T,
        };
      }

      return data;
    } catch (err: unknown) {
      if (process.env.NODE_ENV !== 'production') console.error(`API Error on ${endpoint}:`, err);
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Network error occurred',
        data: {} as T,
      };
    }
  }

  // Home Storefront
  async getHome(): Promise<ApiResponse<{
    hero: { main: HeroSlide[]; minor1: HeroSlide[]; minor2: HeroSlide[] };
    categories: Category[];
    featuredProducts: Product[];
    bestSellingProducts: Product[];
    newestProducts: Product[];
    mostViewedProducts: Product[];
  }>> {
    return this.request('/home');
  }

  // Shop / Catalog
  async getShop(params: Record<string, string | number | boolean | string[] | undefined> = {}): Promise<ApiResponse<{
    products: Product[];
    pagination: { current_page: number; last_page: number; total: number };
    categories: (Category & { products_count: number })[];
    brands: string[];
    colors: string[];
    best_selling: Product[];
  }>> {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== '') {
        if (Array.isArray(val)) {
          val.forEach((item) => query.append(`${key}[]`, String(item)));
        } else {
          query.append(key, String(val));
        }
      }
    });
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request(`/shop${qs}`);
  }

  // Single Product
  async getProduct(reference: string): Promise<ApiResponse<{
    product: Product;
    similar_products: Product[];
  }>> {
    return this.request(`/shop/products/${reference}`);
  }

  // Categories
  async getCategories(): Promise<ApiResponse<Category[]>> {
    return this.request('/shop/categories');
  }

  // Cart
  async getCart(): Promise<ApiResponse<{
    cart_reference: string;
    items: { product: Product; quantity: number; subtotal: number }[];
    count: number;
    total: number;
  }>> {
    return this.request('/cart');
  }

  async addToCart(productReference: string, quantity = 1, bidData?: {
    place_bid?: boolean;
    bidder_name?: string;
    bidder_phone?: string;
    bid_amount?: number;
  }): Promise<ApiResponse<unknown>> {
    return this.request('/cart/add', {
      method: 'POST',
      body: JSON.stringify({
        product: productReference,
        quantity,
        ...bidData,
      }),
    });
  }

  async updateCart(quantities: Record<string, number>): Promise<ApiResponse<unknown>> {
    return this.request('/cart/update', {
      method: 'PUT',
      body: JSON.stringify({ quantities }),
    });
  }

  async removeFromCart(productReference: string): Promise<ApiResponse<unknown>> {
    return this.request('/cart/remove', {
      method: 'DELETE',
      body: JSON.stringify({ productReference }),
    });
  }

  async clearCart(): Promise<ApiResponse<unknown>> {
    return this.request('/cart/clear', {
      method: 'POST',
    });
  }

  async applyCoupon(code: string): Promise<ApiResponse<{
    code: string;
    discount_percentage: number;
  }>> {
    return this.request('/cart/coupon', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  }

  // Checkout & Orders
  async getCheckoutStates(): Promise<ApiResponse<{ states: string[]; states_and_lgas: Record<string, string[]> }>> {
    return this.request('/checkout/states');
  }

  async getStateLgas(state: string): Promise<ApiResponse<string[]>> {
    return this.request(`/checkout/state-lgas?state=${encodeURIComponent(state)}`);
  }

  async getWhatsappConfig(): Promise<ApiResponse<{
    enabled: boolean;
    phone: string | null;
    channels: {
      opay: boolean;
      nine_psb: boolean;
      on_delivery: boolean;
      whatsapp: boolean;
    };
  }>> {
    return this.request('/checkout/whatsapp-config');
  }

  async getSupportContact(): Promise<ApiResponse<{
    email: string;
    whatsapp: { enabled: boolean; number: string | null };
  }>> {
    return this.request('/support/contact');
  }

  async getAdminSupportSettings(): Promise<ApiResponse<{
    whatsapp_support_number: string | null;
  }>> {
    return this.request('/admin/support-settings');
  }

  async updateAdminSupportSettings(data: {
    whatsapp_support_number?: string;
  }): Promise<ApiResponse<{ whatsapp_support_number: string | null }>> {
    return this.request('/admin/support-settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async updateStorefrontSettings(data: {
    whatsapp_order_number?: string;
    payment_channels: {
      opay: boolean;
      nine_psb: boolean;
      on_delivery: boolean;
      whatsapp: boolean;
    };
  }): Promise<ApiResponse<{ whatsapp_order_number: string | null; channels: typeof data.payment_channels }>> {
    return this.request('/admin/storefront-settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async placeOrder(orderData: {
    name?: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    state: string;
    lga: string;
    address: string;
    address2?: string;
    landmark?: string;
    delivery_method?: string;
    payment_method: 'online' | 'on_delivery' | 'whatsapp';
    payment_gateway?: 'opay' | '9psb' | null;
    notes?: string;
    additionalInfo?: string;
    items?: Array<{ reference?: string; product?: string; quantity: number }>;
  }): Promise<ApiResponse<{
    order_reference: string;
    order_no: string;
    total_price: number;
    status: string;
    payment_status?: string;
    payment_method?: string;
    delivery_status?: string;
    amount_due?: number;
    payment_url?: string;
    payment_gateway?: 'opay' | '9psb' | null;
    attempt_reference?: string | null;
    provider?: string;
    whatsapp_phone?: string | null;
    whatsapp_order?: {
      order_reference: string;
      order_no: string;
      total_price: number;
      items: Array<{ title: string; quantity: number; unit_price: number; line_amount: number }>;
      customer: { name: string; phone: string; email: string };
      delivery: { address: string; address2?: string; landmark?: string; lga: string; state: string; notes?: string };
    } | null;
  }>> {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify({
        ...orderData,
        cart_reference: this.getCartReference(),
      }),
    });
  }

  // Payment
  async initiatePayment(reference: string): Promise<ApiResponse<{
    order_reference: string;
    order_no: string;
    amount: number;
    payment_url: string;
    gateway_order_no?: string;
    attempt_reference?: string;
    provider?: string;
  }>> {
    return this.request(`/payment/initiate/${reference}`, {
      method: 'POST',
      body: undefined,
    });
  }

  async retryPayment(reference: string, payment_gateway: 'opay' | '9psb'): Promise<ApiResponse<{
    payment_url?: string;
    attempt_reference?: string;
    provider?: string;
  }>> {
    return this.request(`/payment/retry/${reference}`, { method: 'POST', body: JSON.stringify({ payment_gateway }) });
  }

  async getPaymentStatus(reference: string): Promise<ApiResponse<{
    order_reference: string;
    order_no: string;
    total_price: number;
    payment_status: string;
    order_status: string;
    payment_gateway?: string | null;
    attempt_reference?: string | null;
  }>> {
    return this.request(`/payment/status/${reference}`);
  }

  // Auth
  async login(credentials: { email: string; password: string }): Promise<ApiResponse<{ user: User }>> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(data: { name: string; email: string; phone?: string; password: string; password_confirmation: string }): Promise<ApiResponse<{ user: User }>> {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async logout(): Promise<ApiResponse<unknown>> {
    return this.request('/auth/logout', {
      method: 'POST',
    });
  }

  async getUser(): Promise<ApiResponse<{ user: User }>> {
    return this.request('/auth/user');
  }

  async getSocialProviders(): Promise<ApiResponse<{ providers: { google: boolean; facebook: boolean } }>> {
    return this.request('/auth/social-providers');
  }

  async getAdminSocialProviders(): Promise<ApiResponse<{ providers: { google: { enabled: boolean; configured: boolean }; facebook: { enabled: boolean; configured: boolean } } }>> {
    return this.request('/admin/social-providers');
  }

  async updateSocialProviders(providers: { google: boolean; facebook: boolean }): Promise<ApiResponse<{ providers: { google: boolean; facebook: boolean } }>> {
    return this.request('/admin/social-providers', {
      method: 'PUT',
      body: JSON.stringify(providers),
    });
  }

  async forgotPassword(email: string): Promise<ApiResponse<unknown>> {
    return this.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(data: { token: string; email: string; password: string; password_confirmation: string }): Promise<ApiResponse<unknown>> {
    return this.request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProfile(data: { name: string; phone?: string }): Promise<ApiResponse<{ user: User }>> {
    return this.request('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async updatePassword(data: { current_password: string; password: string; password_confirmation: string }): Promise<ApiResponse<unknown>> {
    return this.request('/user/password', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async getOrders(params?: { search?: string; page?: number }): Promise<ApiResponse<{
    orders: Order[];
    pagination?: {
      current_page: number;
      last_page: number;
      total: number;
    };
  }>> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.page) query.append('page', String(params.page));
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request(`/orders${qs}`);
  }

  async getOrder(reference: string): Promise<ApiResponse<Order>> {
    return this.request(`/orders/${reference}`);
  }

  async generateDeliveryOtp(reference: string): Promise<ApiResponse<{ otp: string; expires_at: string }>> {
    return this.request(`/orders/${reference}/delivery-otp`, { method: 'POST' });
  }

  async assignDelivery(reference: string, data: {
    delivery_person_name: string;
    delivery_person_phone: string;
    estimated_delivery_date?: string;
    expires_in_days?: number;
  }): Promise<ApiResponse<{ assignment: DeliveryAssignment; delivery_url: string }>> {
    return this.request(`/admin/orders/${reference}/delivery/assign`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async revokeDelivery(reference: string): Promise<ApiResponse<unknown>> {
    return this.request(`/admin/orders/${reference}/delivery/revoke`, { method: 'POST' });
  }

  async reissueDeliveryLink(reference: string): Promise<ApiResponse<{ delivery_url: string }>> {
    return this.request(`/admin/orders/${reference}/delivery/reissue-link`, { method: 'POST' });
  }

  async getDeliveryTimeline(reference: string): Promise<ApiResponse<{
    order: Order;
    assignments: DeliveryAssignment[];
    events: DeliveryEvent[];
  }>> {
    return this.request(`/admin/orders/${reference}/delivery/timeline`);
  }

  async resolveDeliveryToken(token: string): Promise<ApiResponse<{
    assignment: DeliveryAssignment;
    order: {
      reference: string;
      order_no: string;
      order_status: string;
      delivery_status: string;
      payment_method: string;
      payment_gateway?: 'opay' | '9psb' | null;
      payment_status: string;
      amount_due: number | string;
      delivery_payment_gateway?: 'opay' | '9psb' | null;
      shipping?: OrderShippingInfo;
      items?: OrderProductItem[];
    };
  }>> {
    return this.request(`/delivery/${encodeURIComponent(token)}`);
  }

  async startDelivery(token: string): Promise<ApiResponse<unknown>> {
    return this.request(`/delivery/${encodeURIComponent(token)}/start`, { method: 'POST' });
  }

  async failDelivery(token: string, reason: string): Promise<ApiResponse<unknown>> {
    return this.request(`/delivery/${encodeURIComponent(token)}/fail`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  async completeDelivery(token: string, data: {
    otp: string;
    amount_collected?: number;
    payment_method?: 'Cash' | 'Transfer' | 'POS' | 'Gateway';
    payment_gateway?: 'opay' | '9psb' | null;
    payment_attempt_reference?: string;
    payment_reference?: string;
  }): Promise<ApiResponse<unknown>> {
    return this.request(`/delivery/${encodeURIComponent(token)}/complete`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async createDeliveryPaymentAttempt(token: string, payment_gateway: 'opay' | '9psb'): Promise<ApiResponse<{
    payment_url?: string;
    attempt_reference?: string;
    provider?: string;
  }>> {
    return this.request(`/delivery/${encodeURIComponent(token)}/payment-attempt`, {
      method: 'POST', body: JSON.stringify({ payment_gateway }),
    });
  }

  async getDeliveryPaymentStatus(token: string): Promise<ApiResponse<{
    status: string;
    payment_status?: string;
    amount_collected?: number | string;
  }>> {
    return this.request(`/delivery/${encodeURIComponent(token)}/payment-status`);
  }

  async updateAdminOrderStatus(
    idOrReference: string | number,
    orderStatus: string,
    paymentStatus?: string
  ): Promise<ApiResponse<{
    id: number;
    reference: string;
    order_status: string;
    payment_status: string;
  }>> {
    return this.request(`/admin/orders/${idOrReference}/status`, {
      method: 'PUT',
      body: JSON.stringify({
        order_status: orderStatus,
        payment_status: paymentStatus,
      }),
    });
  }

  // Newsletter
  async subscribeNewsletter(email: string): Promise<ApiResponse<unknown>> {
    return this.request('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  // Admin Users
  async getAdminUsers(params?: { search?: string; role?: string; status?: string }): Promise<ApiResponse<{
    users: User[];
  }>> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.role && params.role !== 'All') query.append('role', params.role);
    if (params?.status && params.status !== 'All') query.append('status', params.status);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request(`/admin/users${qs}`);
  }

  async toggleAdminUserStatus(reference: string | number): Promise<ApiResponse<{ user: User }>> {
    return this.request(`/admin/users/${reference}/status`, {
      method: 'PUT',
    });
  }

  async updateAdminUser(reference: string | number, data: Partial<User>): Promise<ApiResponse<{ user: User }>> {
    return this.request(`/admin/users/${reference}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAdminUser(reference: string | number): Promise<ApiResponse<{ message: string }>> {
    return this.request(`/admin/users/${reference}`, {
      method: 'DELETE',
    });
  }

  // Admin Transactions
  async getAdminTransactions(params?: { search?: string; status?: string; payment_method?: string; page?: number }): Promise<ApiResponse<{
    transactions: Transaction[];
    total: number;
  }>> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.status && params.status !== 'All') query.append('status', params.status);
    if (params?.payment_method && params.payment_method !== 'All') query.append('payment_method', params.payment_method);
    if (params?.page) query.append('page', String(params.page));
    const qs = query.toString() ? `?${query.toString()}` : '';

    const res = await this.request<{
      transactions: Transaction[];
      pagination?: { current_page: number; last_page: number; total: number };
      total?: number;
    }>(`/admin/transactions${qs}`);

    if (res.success && res.data) {
      const list = Array.isArray(res.data.transactions) ? res.data.transactions : [];
      const total = res.data.pagination?.total ?? res.data.total ?? list.length;
      return {
        ...res,
        data: {
          transactions: list,
          total,
        },
      };
    }

    return {
      success: false,
      message: res.message || 'Failed to retrieve transactions',
      data: {
        transactions: [],
        total: 0,
      },
    };
  }


  // Admin Products
  async getAdminProducts(params?: { search?: string; category?: string }): Promise<ApiResponse<{
    products: Product[];
    total: number;
  }>> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.category && params.category !== 'All') query.append('category', params.category);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request(`/admin/products${qs}`);
  }

  async getPartnerProducts(params?: { search?: string; category?: string }): Promise<ApiResponse<{
    products: Product[];
    total: number;
  }>> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.category && params.category !== 'All') query.append('category', params.category);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request(`/partner/products${qs}`);
  }

  async createPartnerProduct(data: {
    title: string;
    price: number | string;
    original_price?: number | string;
    quantity?: number;
    category?: string;
    grade?: string;
    main_image_url?: string;
    images?: string[];
    specifications?: string | Record<string, string>;
    description: string;
    included_items: string;
  }): Promise<ApiResponse<{ product: Product }>> {
    return this.request('/partner/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePartnerProduct(reference: string | number, data: {
    title?: string;
    price?: number | string;
    original_price?: number | string;
    quantity?: number;
    category?: string;
    grade?: string;
    main_image_url?: string;
    images?: string[];
    other_images?: string[];
    specifications?: string | Record<string, string>;
    description?: string;
    included_items?: string;
    is_deal?: boolean;
  }): Promise<ApiResponse<{ product: Product }>> {
    return this.request(`/partner/products/${reference}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async createAdminProduct(data: {
    title: string;
    price: number | string;
    original_price?: number | string;
    quantity?: number;
    category?: string;
    grade?: string;
    main_image_url?: string;
    images?: string[];
    specifications?: string | Record<string, string>;
    featured?: boolean;
    is_deal?: boolean;
    description: string;
    included_items: string;
  }): Promise<ApiResponse<{ product: Product }>> {
    return this.request('/admin/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateAdminProduct(reference: string | number, data: Record<string, unknown>): Promise<ApiResponse<{ product: Product }>> {
    return this.request(`/admin/products/${reference}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAdminProduct(reference: string | number): Promise<ApiResponse<unknown>> {
    return this.request(`/admin/products/${reference}`, {
      method: 'DELETE',
    });
  }

  // Customer & Product Reviews
  async getReviews(params?: { search?: string; rating?: string; product_reference?: string }): Promise<ApiResponse<{
    reviews: ReviewItem[];
    total: number;
  }>> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.rating && params.rating !== 'All') query.append('rating', params.rating);
    if (params?.product_reference) query.append('product_reference', params.product_reference);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request(`/reviews${qs}`);
  }

  async submitReview(data: {
    name: string;
    comment: string;
    email?: string;
    rating?: number;
    product_reference?: string;
    product_name?: string;
  }): Promise<ApiResponse<{ review: ReviewItem }>> {
    return this.request('/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteReview(reference: string | number): Promise<ApiResponse<unknown>> {
    return this.request(`/reviews/${reference}`, {
      method: 'DELETE',
    });
  }

  // Partnership Applications
  async submitPartnerRequest(data: {
    business_name: string;
    business_address: string;
    contact_name: string;
    email: string;
    phone: string;
    product_categories: string[];
    description?: string;
  }): Promise<ApiResponse<{ request: PartnerRequest }>> {
    return this.request('/partners/add', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getPartnerRequests(params?: { search?: string; status?: string }): Promise<ApiResponse<{ requests: PartnerRequest[]; total?: number }>> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.status && params.status !== 'All') query.append('status', params.status);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request(`/admin/partners${qs}`);
  }

  async updatePartnerRequestStatus(
    reference: string,
    status: 'APPROVED' | 'REJECTED'
  ): Promise<ApiResponse<{ request?: PartnerRequest }>> {
    return this.request(`/admin/partners/${reference}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }


  // Admin Categories & Subcategories
  async getAdminCategories(): Promise<ApiResponse<{ categories: Category[] }>> {
    return this.request('/admin/categories');
  }

  async createAdminCategory(data: { name: string; description?: string; subcategories?: string[] | string }): Promise<ApiResponse<{ category: Category }>> {
    return this.request('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteAdminCategory(reference: string | number): Promise<ApiResponse<unknown>> {
    return this.request(`/admin/categories/${reference}`, {
      method: 'DELETE',
    });
  }

  async createAdminSubcategory(data: { category_id: string | number; name: string; description?: string }): Promise<ApiResponse<{ subcategory: SubCategory; category: Category }>> {
    return this.request('/admin/subcategories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteAdminSubcategory(reference: string | number): Promise<ApiResponse<unknown>> {
    return this.request(`/admin/subcategories/${reference}`, {
      method: 'DELETE',
    });
  }

  // Admin Coupons
  async getAdminCoupons(params?: { search?: string; status?: string }): Promise<ApiResponse<{ coupons: Coupon[] }>> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.status && params.status !== 'All') query.append('status', params.status);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request(`/admin/coupons${qs}`);
  }

  async createAdminCoupon(data: { code: string; rate: number; available_slots: number; status?: string }): Promise<ApiResponse<{ coupon: Coupon }>> {
    return this.request('/admin/coupons', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async toggleAdminCouponStatus(reference: string | number): Promise<ApiResponse<{ coupon: Coupon }>> {
    return this.request(`/admin/coupons/${reference}/status`, {
      method: 'PUT',
    });
  }

  async deleteAdminCoupon(reference: string | number): Promise<ApiResponse<unknown>> {
    return this.request(`/admin/coupons/${reference}`, {
      method: 'DELETE',
    });
  }
}



export const api = new ApiClient();
