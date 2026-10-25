import http from "./http";

export interface WhatsappCheckoutDraftItem {
  product_id: number;
  quantity: number;
}

export interface CreateWhatsappCheckoutDraftRequest {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  items: WhatsappCheckoutDraftItem[];
}

export interface CreateWhatsappCheckoutDraftResponse {
  token: string;
  review_url: string;
}

export interface WhatsappCheckoutDraftItemDetail {
  product_id: number;
  product_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
  current_stock: number;
}

export interface WhatsappCheckoutDraft {
  id: number;
  token: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  status: "pending" | "accepted" | "rejected" | "expired";
  expires_at: string;
  created_at: string;
  items: WhatsappCheckoutDraftItemDetail[];
  total: number;
  is_expired: boolean;
  order_id: number | null;
}

export const whatsappCheckoutsService = {
  createDraft: async (
    data: CreateWhatsappCheckoutDraftRequest,
  ): Promise<CreateWhatsappCheckoutDraftResponse> => {
    const response = await http.post("/whatsapp-checkouts", data);
    return response.data.data;
  },

  getDraft: async (token: string): Promise<WhatsappCheckoutDraft> => {
    const response = await http.get(`/whatsapp-checkouts/${token}`);
    return response.data.data;
  },

  acceptDraft: async (token: string): Promise<{ order_id: number; draft_status: string }> => {
    const response = await http.post(`/whatsapp-checkouts/${token}/accept`);
    return response.data.data;
  },

  rejectDraft: async (token: string): Promise<{ draft_status: string }> => {
    const response = await http.post(`/whatsapp-checkouts/${token}/reject`);
    return response.data.data;
  },
};
