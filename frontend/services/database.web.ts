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
    console.log('Initializing database for platform:', Platform.OS);
    // On web, we'll use in-memory storage
    inMemoryData = {
      parties: [],
      orders: [],
      orderItems: [],
      materialTransactions: [],
      financialTransactions: [],
    };
    console.log('In-memory storage initialized');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

export const getDatabase = () => {
  return null; // Web uses in-memory storage
};

export const getInMemoryData = () => inMemoryData;
