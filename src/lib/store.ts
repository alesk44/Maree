// Shared database-facing domain types. Product data is loaded from Supabase.
export type Status = "disponible" | "réservé" | "épuisé";
export type OrderStatus = "envoyée" | "confirmée" | "prête" | "livrée";

export interface Fisher {
  id: string;
  name: string;
  boat: string;
  port: string;
  method: string;
  phone: string;
  email: string;
  bio: string;
  since: number;
}

export interface Catch {
  id: string;
  species: string;
  emoji: string;
  fisherId: string;
  zone: string;
  caughtAt: string;
  landedAt: string;
  qtyKg: number;
  priceKg: number;
  grade: string;
  method: string;
  storage: string;
  status: Status;
}

export interface Order {
  id: string;
  catchId: string;
  restaurant: string;
  contact: string;
  qtyKg: number;
  slot: string;
  mode: "livraison" | "retrait";
  note: string;
  status: OrderStatus;
  createdAt: string;
}

export const ORDER_STEPS: OrderStatus[] = ["envoyée", "confirmée", "prête", "livrée"];
