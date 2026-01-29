import { Platform } from 'react-native';
import { getDatabase, getInMemoryData } from './database';
import { Order, OrderItem, MaterialTransaction, FinancialTransaction } from '../types';
import { updatePartyBalance } from './partyService';

export const createOrder = async (
  order: Omit<Order, 'id' | 'createdAt' | 'orderNumber'>,
  items: Omit<OrderItem, 'id' | 'orderId'>[]
): Promise<Order> => {
  const id = Date.now().toString();
  const createdAt = new Date().toISOString();
  const orderNumber = `ORD-${Date.now()}`;

  if (Platform.OS === 'web') {
    const data = getInMemoryData();
    
    const newOrder = { ...order, id, createdAt, orderNumber };
    data.orders.push(newOrder);
    
    // Create order items
    const orderItems = items.map((item, idx) => ({
      ...item,
      id: `${id}-${idx}`,
      orderId: id,
    }));
    data.orderItems.push(...orderItems);
    
    // Create material transaction if order is in progress
    if (order.status === 'In Progress') {
      const mtId = `MT-${Date.now()}`;
      data.materialTransactions.push({
        id: mtId,
        partyId: order.partyId,
        orderId: id,
        transactionType: order.orderType,
        description: `Material transaction for order ${orderNumber}`,
        createdAt,
      });
    }
    
    return { ...newOrder, items: orderItems };
  }

  const db = getDatabase();
  if (db) {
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
  }

  return { ...order, id, createdAt, orderNumber, items: items.map((item, idx) => ({ ...item, id: `${id}-${idx}`, orderId: id })) };
};

export const getOrdersByPartyId = async (partyId: string): Promise<Order[]> => {
  if (Platform.OS === 'web') {
    const data = getInMemoryData();
    const orders = data.orders.filter((o: Order) => o.partyId === partyId)
      .sort((a: Order, b: Order) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    // Get items for each order
    orders.forEach((order: Order) => {
      order.items = data.orderItems.filter((item: OrderItem) => item.orderId === order.id);
    });
    
    return orders;
  }

  const db = getDatabase();
  if (db) {
    const orders = await db.getAllAsync<Order>('SELECT * FROM orders WHERE partyId = ? ORDER BY createdAt DESC', [partyId]);
    
    // Get items for each order
    for (const order of orders) {
      const items = await db.getAllAsync<OrderItem>('SELECT * FROM order_items WHERE orderId = ?', [order.id]);
      order.items = items;
    }
    
    return orders;
  }
  return [];
};

export const updateOrderStatus = async (orderId: string, status: string): Promise<void> => {
  const completedAt = status === 'Completed' ? new Date().toISOString() : null;

  if (Platform.OS === 'web') {
    const data = getInMemoryData();
    const order = data.orders.find((o: Order) => o.id === orderId);
    if (order) {
      order.status = status;
      if (completedAt) {
        order.completedAt = completedAt;
      }
      
      // If completed, create financial transaction
      if (status === 'Completed') {
        const ftId = `FT-${Date.now()}`;
        data.financialTransactions.push({
          id: ftId,
          partyId: order.partyId,
          orderId: orderId,
          transactionType: order.orderType,
          amount: order.totalAmount,
          description: `Financial transaction for order ${order.orderNumber}`,
          createdAt: completedAt,
        });

        // Update party balance
        if (order.orderType === 'Sale') {
          await updatePartyBalance(order.partyId, order.totalAmount, 'add');
        } else if (order.orderType === 'Purchase') {
          await updatePartyBalance(order.partyId, order.totalAmount, 'subtract');
        }
      }
    }
    return;
  }

  const db = getDatabase();
  if (db) {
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
  }
};

export const getMaterialTransactionsByPartyId = async (partyId: string): Promise<MaterialTransaction[]> => {
  if (Platform.OS === 'web') {
    const data = getInMemoryData();
    const transactions = data.materialTransactions.filter((t: MaterialTransaction) => t.partyId === partyId)
      .sort((a: MaterialTransaction, b: MaterialTransaction) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    // Get order details for each transaction
    transactions.forEach((transaction: MaterialTransaction) => {
      transaction.orderDetails = data.orders.find((o: Order) => o.id === transaction.orderId);
    });
    
    return transactions;
  }

  const db = getDatabase();
  if (db) {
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
  }
  return [];
};

export const getFinancialTransactionsByPartyId = async (partyId: string): Promise<FinancialTransaction[]> => {
  if (Platform.OS === 'web') {
    const data = getInMemoryData();
    const transactions = data.financialTransactions.filter((t: FinancialTransaction) => t.partyId === partyId)
      .sort((a: FinancialTransaction, b: FinancialTransaction) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    // Get order details for each transaction
    transactions.forEach((transaction: FinancialTransaction) => {
      if (transaction.orderId) {
        transaction.orderDetails = data.orders.find((o: Order) => o.id === transaction.orderId);
      }
    });
    
    return transactions;
  }

  const db = getDatabase();
  if (db) {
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
  }
  return [];
};
