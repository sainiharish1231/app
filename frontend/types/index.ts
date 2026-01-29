export interface Party {
  id: string;
  name: string;
  mobile?: string;
  address?: string;
  gstNumber?: string;
  email?: string;
  panNumber?: string;
  openingBalance: number;
  currentBalance: number;
  partyType: PartyType;
  balanceType: BalanceType;
  createdAt: string;
}

export type PartyType = 'Customer' | 'Supplier' | 'Both';
export type BalanceType = 'Credit' | 'Debit';
export type OrderType = 'Purchase' | 'Sale';
export type OrderStatus = 'Pending' | 'In Progress' | 'Completed';
export type TransactionType = 'Purchase' | 'Sale' | 'Payment' | 'Receipt';

export interface Order {
  id: string;
  partyId: string;
  orderType: OrderType;
  orderNumber: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  completedAt?: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  itemName: string;
  quantity: number;
  price: number;
  amount: number;
}

export interface MaterialTransaction {
  id: string;
  partyId: string;
  orderId: string;
  transactionType: TransactionType;
  description?: string;
  items?: string; // JSON string of items
  createdAt: string;
  orderDetails?: Order;
}

export interface FinancialTransaction {
  id: string;
  partyId: string;
  orderId?: string;
  transactionType: TransactionType;
  amount: number;
  paymentMethod?: string;
  description?: string;
  createdAt: string;
  orderDetails?: Order;
}
