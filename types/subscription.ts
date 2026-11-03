export interface Subscription {
  id: number;
  userId: number;
  planId: number;

  parentName?: string;
  studentName?: string;
  planName?: string;

  price?: string | number;

  status: "Paid" | "Pending" | "Overdue" | string;

  startedAt?: string;
  paymentMethod?: string;

  jazzCashNumber?: string;
  transactionId?: string;
  paymentStatus?: string;
  paidAt?: string;

  [key: string]: any;
}

export interface SubscriptionStatusPayload {
  status: string;
}