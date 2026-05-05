export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      businesses: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          logo_url: string | null;
          address: string | null;
          city: string | null;
          phone: string | null;
          email: string | null;
          tax_id: string | null;
          invoice_prefix: string;
          next_invoice_number: number;
          currency: string;
          tagline: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          logo_url?: string | null;
          address?: string | null;
          city?: string | null;
          phone?: string | null;
          email?: string | null;
          tax_id?: string | null;
          invoice_prefix?: string;
          next_invoice_number?: number;
          currency?: string;
          tagline?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["businesses"]["Insert"]>;
        Relationships: [];
      };
      shopkeepers: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          shop_name: string | null;
          phone: string | null;
          address: string | null;
          area: string | null;
          credit_limit: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          shop_name?: string | null;
          phone?: string | null;
          address?: string | null;
          area?: string | null;
          credit_limit?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["shopkeepers"]["Insert"]>;
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
        Relationships: [];
      };
      brands: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["brands"]["Insert"]>;
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          brand_id: string | null;
          category_id: string | null;
          unit: string;
          price_per_unit: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          brand_id?: string | null;
          category_id?: string | null;
          unit: string;
          price_per_unit: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["products"]["Insert"]>;
        Relationships: [];
      };
      invoices: {
        Row: {
          id: string;
          user_id: string;
          shopkeeper_id: string;
          invoice_number: string;
          invoice_date: string;
          due_date: string | null;
          subtotal: string;
          discount_type: "flat" | "percent";
          discount_value: string;
          discount_amount: string;
          tax_rate: string;
          tax_amount: string;
          total_amount: string;
          amount_paid: string;
          amount_remaining: string;
          status: "draft" | "sent" | "paid" | "partial" | "overdue";
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          shopkeeper_id: string;
          invoice_number: string;
          invoice_date?: string;
          due_date?: string | null;
          subtotal?: string;
          discount_type?: "flat" | "percent";
          discount_value?: string;
          discount_amount?: string;
          tax_rate?: string;
          tax_amount?: string;
          total_amount?: string;
          amount_paid?: string;
          amount_remaining?: string;
          status?: "draft" | "sent" | "paid" | "partial" | "overdue";
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["invoices"]["Insert"]>;
        Relationships: [];
      };
      invoice_items: {
        Row: {
          id: string;
          invoice_id: string;
          product_id: string | null;
          product_name: string;
          product_unit: string;
          quantity: string;
          unit_price: string;
          total_price: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          invoice_id: string;
          product_id?: string | null;
          product_name: string;
          product_unit: string;
          quantity: string;
          unit_price: string;
          total_price: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["invoice_items"]["Insert"]>;
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          user_id: string;
          invoice_id: string;
          shopkeeper_id: string;
          amount: string;
          payment_date: string;
          method: "cash" | "bank_transfer" | "upi" | "cheque";
          reference_number: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          invoice_id: string;
          shopkeeper_id: string;
          amount: string;
          payment_date?: string;
          method?: "cash" | "bank_transfer" | "upi" | "cheque";
          reference_number?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["payments"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_next_invoice_number: {
        Args: {
          p_user_id: string;
        };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type TableRow<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
