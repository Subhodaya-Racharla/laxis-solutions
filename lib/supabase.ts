// Shared table types. The database client lives in lib/supabaseAdmin.ts (server only).
export type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  image_url: string;
  category: string;
  in_stock: boolean;
  visible: boolean;
  created_at: string;
};

export type Order = {
  id: string;
  customer_name: string;
  phone: string;
  items: Array<{ product_id: string; name: string; price: number; qty: number }>;
  total: number;
  status: "Pending" | "Confirmed" | "Delivered";
  payment_status: string;
  created_at: string;
};

export type Lead = {
  id: string;
  name: string;
  business_name: string;
  phone: string;
  service: string;
  message: string;
  contacted: boolean;
  created_at: string;
};
