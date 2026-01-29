import { getDatabase } from './database';
import { Order, OrderItem, MaterialTransaction, FinancialTransaction } from '../types';
import { updatePartyBalance } from './partyService';

export const createOrder = async (
  order: Omit<Order, 'id' | 'createdAt' | 'orderNumber'>,
  items: Omit<OrderItem, 'id' | 'orderId'>[]
): Promise<Order> => {
  const db = getDatabase();
  const id = Date.now().toString();
  const createdAt = new Date().toISOString();
  const orderNumber = `ORD-${Date.now()}`;

  // Create order
  await db.runAsync(
    `INSERT INTO orders (id, partyId, orderType, orderNumber, totalAmount, status, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, order.partyId, order.orderType, orderNumber, order.totalAmount, order.status, createdAt]
  );

  // Create order items
  for (const item of items) {
    const itemId = `${id}-${Date.now()}-${Math.random()}`;
    await db.runAsync(
      `INSERT INTO order_items (id, orderId, itemName, quantity, price, amount)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [itemId, id, item.itemName, item.quantity, item.price, item.amount]
    );
  }

  // Create material transaction if order is in progress
  if (order.status === 'In Progress') {
    const mtId = `MT-${Date.now()}`;
    await db.runAsync(
      `INSERT INTO material_transactions (id, partyId, orderId, transactionType, description, createdAt)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [mtId, order.partyId, id, order.orderType, `Material transaction for order ${orderNumber}`, createdAt]
    );
  }

  return { ...order, id, createdAt, orderNumber, items: items.map((item, idx) => ({ ...item, id: `${id}-${idx}`, orderId: id })) };
};

export const getOrdersByPartyId = async (partyId: string): Promise<Order[]> => {
  const db = getDatabase();
  const orders = await db.getAllAsync<Order>('SELECT * FROM orders WHERE partyId = ? ORDER BY createdAt DESC', [partyId]);
  
  // Get items for each order
  for (const order of orders) {
    const items = await db.getAllAsync<OrderItem>('SELECT * FROM order_items WHERE orderId = ?', [order.id]);
    order.items = items;
  }
  
  return orders;
};

export const updateOrderStatus = async (orderId: string, status: string): Promise<void> => {
  const db = getDatabase();
  const completedAt = status === 'Completed' ? new Date().toISOString() : null;
  
  await db.runAsync(
    'UPDATE orders SET status = ?, completedAt = ? WHERE id = ?',
    [status, completedAt, orderId]
  );

  // If completed, create financial transaction
  if (status === 'Completed') {
    const order = await db.getFirstAsync<Order>('SELECT * FROM orders WHERE id = ?', [orderId]);
    if (order) {
      const ftId = `FT-${Date.now()}`;
      await db.runAsync(
        `INSERT INTO financial_transactions (id, partyId, orderId, transactionType, amount, description, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [ftId, order.partyId, orderId, order.orderType, order.totalAmount, `Financial transaction for order ${order.orderNumber}`, completedAt]
      );

      // Update party balance
      if (order.orderType === 'Sale') {
        await updatePartyBalance(order.partyId, order.totalAmount, 'add');
      } else if (order.orderType === 'Purchase') {
        await updatePartyBalance(order.partyId, order.totalAmount, 'subtract');
      }
    }
  }
};

export const getMaterialTransactionsByPartyId = async (partyId: string): Promise<MaterialTransaction[]> => {
  const db = getDatabase();
  const transactions = await db.getAllAsync<MaterialTransaction>(
    'SELECT * FROM material_transactions WHERE partyId = ? ORDER BY createdAt DESC',
    [partyId]
  );
  
  // Get order details for each transaction
  for (const transaction of transactions) {
    const order = await db.getFirstAsync<Order>('SELECT * FROM orders WHERE id = ?', [transaction.orderId]);
    if (order) {
      transaction.orderDetails = order;
    }
  }
  
  return transactions;
};

export const getFinancialTransactionsByPartyId = async (partyId: string): Promise<FinancialTransaction[]> => {
  const db = getDatabase();
  const transactions = await db.getAllAsync<FinancialTransaction>(
    'SELECT * FROM financial_transactions WHERE partyId = ? ORDER BY createdAt DESC',
    [partyId]
  );
  
  // Get order details for each transaction
  for (const transaction of transactions) {
    if (transaction.orderId) {
      const order = await db.getFirstAsync<Order>('SELECT * FROM orders WHERE id = ?', [transaction.orderId]);
      if (order) {
        transaction.orderDetails = order;
      }
    }
  }
  
  return transactions;
};
