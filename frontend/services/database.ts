import { Platform } from 'react-native';

let db: any = null;
let SQLite: any = null;
let inMemoryData: any = {
  parties: [],
  orders: [],
  orderItems: [],
  materialTransactions: [],
  financialTransactions: [],
};

export const initDatabase = async () => {
  try {
    // Only use SQLite on native platforms
    if (Platform.OS !== 'web') {
      SQLite = await import('expo-sqlite');
      db = await SQLite.openDatabaseAsync('partymanager.db');
      
      // Create tables
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS parties (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          mobile TEXT,
          address TEXT,
          gstNumber TEXT,
          email TEXT,
          panNumber TEXT,
          openingBalance REAL DEFAULT 0,
          currentBalance REAL DEFAULT 0,
          partyType TEXT NOT NULL,
          balanceType TEXT NOT NULL,
          createdAt TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          partyId TEXT NOT NULL,
          orderType TEXT NOT NULL,
          orderNumber TEXT NOT NULL,
          totalAmount REAL NOT NULL,
          status TEXT NOT NULL,
          createdAt TEXT NOT NULL,
          completedAt TEXT,
          FOREIGN KEY (partyId) REFERENCES parties (id)
        );

        CREATE TABLE IF NOT EXISTS order_items (
          id TEXT PRIMARY KEY,
          orderId TEXT NOT NULL,
          itemName TEXT NOT NULL,
          quantity REAL NOT NULL,
          price REAL NOT NULL,
          amount REAL NOT NULL,
          FOREIGN KEY (orderId) REFERENCES orders (id)
        );

        CREATE TABLE IF NOT EXISTS material_transactions (
          id TEXT PRIMARY KEY,
          partyId TEXT NOT NULL,
          orderId TEXT NOT NULL,
          transactionType TEXT NOT NULL,
          description TEXT,
          createdAt TEXT NOT NULL,
          FOREIGN KEY (partyId) REFERENCES parties (id),
          FOREIGN KEY (orderId) REFERENCES orders (id)
        );

        CREATE TABLE IF NOT EXISTS financial_transactions (
          id TEXT PRIMARY KEY,
          partyId TEXT NOT NULL,
          orderId TEXT,
          transactionType TEXT NOT NULL,
          amount REAL NOT NULL,
          paymentMethod TEXT,
          description TEXT,
          createdAt TEXT NOT NULL,
          FOREIGN KEY (partyId) REFERENCES parties (id),
          FOREIGN KEY (orderId) REFERENCES orders (id)
        );
      `);

      console.log('SQLite Database initialized successfully');
    } else {
      console.log('Running on web - using in-memory storage');
      // On web, we'll use in-memory storage
      inMemoryData = {
        parties: [],
        orders: [],
        orderItems: [],
        materialTransactions: [],
        financialTransactions: [],
      };
    }
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

export const getDatabase = () => {
  if (Platform.OS === 'web') {
    return null; // Web uses in-memory storage
  }
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
};

export const getInMemoryData = () => inMemoryData;
