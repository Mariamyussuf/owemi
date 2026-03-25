const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

class ApiClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
    }
  }

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return this.token;
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        return { error: data.error || 'Something went wrong' };
      }

      return { data };
    } catch (error) {
      return { error: 'Network error. Please check your connection.' };
    }
  }

  // Auth
  async signup(name: string, email: string, password: string) {
    return this.request<{ token: string; trader: { id: string; name: string; email: string } }>(
      '/auth/signup',
      {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      }
    );
  }

  async login(email: string, password: string) {
    return this.request<{ token: string; trader: { id: string; name: string; email: string } }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
  }

  // Customers
  async verifyCustomer(bvn: string) {
    return this.request<{
      customer: {
        id: string;
        name: string;
        photo_url: string;
        phone: string;
        bvn: string;
        owemi_score: number;
      };
      identity_verified: boolean;
      credit_data: {
        has_credit_history: boolean;
        score?: number;
        status?: 'reliable' | 'caution' | 'high_risk';
        loans?: Array<{ amount: number; status: string; date: string }>;
        message?: string;
      };
      has_overdue_owemi_debts: boolean;
      overdue_debts_count: number;
    }>('/customers/verify', {
      method: 'POST',
      body: JSON.stringify({ bvn }),
    });
  }

  async getCustomers() {
    return this.request<{ customers: Array<any> }>('/customers');
  }

  async getCustomer(id: string) {
    return this.request<{
      customer: {
        id: string;
        name: string;
        photo_url: string;
        phone: string;
        bvn: string;
        owemi_score: number;
        credit_status: any;
      };
      debts: Array<any>;
    }>(`/customers/${id}`);
  }

  // Debts
  async createDebt(customerId: string, amount: number, item: string, dueDate: string) {
    return this.request<{ message: string; debt: any }>('/debts', {
      method: 'POST',
      body: JSON.stringify({
        customer_id: customerId,
        amount,
        item,
        due_date: dueDate,
      }),
    });
  }

  async getDebts() {
    return this.request<{ debts: Array<any>; summary: { total_outstanding: number; count: number } }>(
      '/debts'
    );
  }

  async getOverdueDebts() {
    return this.request<{ debts: Array<any>; summary: { total_overdue: number; count: number } }>(
      '/debts/overdue'
    );
  }

  async markDebtPaid(debtId: string) {
    return this.request<{ message: string; debt: any }>(`/debts/${debtId}/pay`, {
      method: 'PATCH',
    });
  }

  async generatePaymentLink(debtId: string) {
    return this.request<{ payment_link: string; amount: number; customer_name: string }>(
      `/debts/${debtId}/payment-link`,
      {
        method: 'POST',
      }
    );
  }
}

export const api = new ApiClient();
