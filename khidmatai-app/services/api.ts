import Constants from 'expo-constants';

const API_BASE = Constants.expoConfig?.extra?.apiBaseUrl || process.env.EXPO_PUBLIC_API_BASE_URL || 'http://10.5.37.50:8000';

export interface IntentResponse {
  service_type: string;
  location: string;
  time: string;
  urgency_level?: string;
  budget_sensitivity?: string;
  confidence_score: number;
}

export interface Provider {
  provider_id: string;
  name: string;
  distance_km: number;
  travel_time_min: number;
  rating: number;
  reviews_count: number;
  available_slot: string;
  match_score: number;
  reasoning: string;
  quote_pkr: number;
  quote_breakdown: {
    base_rate: number;
    distance: number;
    urgency: number;
    discount: number;
  };
}

export interface RequestResponse {
  intent: IntentResponse;
  providers: Provider[];
  agent_trace_id: string;
  confidence_score: number;
}

export interface BookingResponse {
  booking_id: string;
  status: string;
  receipt: any;
  reminder_time: string;
}

// ─── API helpers ─────────────────────────────────────────────────────────────

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${path}`;
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API ${response.status}: ${text}`);
  }
  return response.json() as Promise<T>;
}

// ─── Public API ───────────────────────────────────────────────────────────────

export const api = {
  request: async (userInput: string, userId: string = 'USR-001'): Promise<RequestResponse> => {
    return await apiFetch<RequestResponse>('/request', {
      method: 'POST',
      body: JSON.stringify({ user_input: userInput, user_id: userId }),
    });
  },

  book: async (
    providerId: string,
    slot: string,
    userId: string = 'USR-001',
    quotePkr: number
  ): Promise<BookingResponse> => {
    return await apiFetch<BookingResponse>('/book', {
      method: 'POST',
      body: JSON.stringify({ provider_id: providerId, slot, user_id: userId, quote_pkr: quotePkr }),
    });
  },

  getStatus: async (bookingId: string) => {
    return await apiFetch<any>(`/status/${bookingId}`);
  },

  submitFeedback: async (bookingId: string, rating: number, comment: string) => {
    return await apiFetch<any>('/feedback', {
      method: 'POST',
      body: JSON.stringify({ booking_id: bookingId, rating, comment }),
    });
  },

  submitDispute: async (bookingId: string, disputeType: string, details: string) => {
    return await apiFetch<any>('/dispute', {
      method: 'POST',
      body: JSON.stringify({ booking_id: bookingId, dispute_type: disputeType, details }),
    });
  },

  registerProvider: async (provider: {
    provider_id: string;
    name: string;
    category: string[];
    area: string;
    base_rate_pkr: number;
  }) => {
    return await apiFetch<any>('/providers', {
      method: 'POST',
      body: JSON.stringify(provider),
    });
  },
};

