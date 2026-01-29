import { Platform } from 'react-native';
import { getDatabase, getInMemoryData } from './database';
import { Party } from '../types';

export const createParty = async (party: Omit<Party, 'id' | 'createdAt' | 'currentBalance'>): Promise<Party> => {
  const id = Date.now().toString();
  const createdAt = new Date().toISOString();
  const currentBalance = party.openingBalance;

  const newParty = { ...party, id, createdAt, currentBalance };

  if (Platform.OS === 'web') {
    const data = getInMemoryData();
    data.parties.push(newParty);
    return newParty;
  }

  const db = getDatabase();
  if (db) {
    await db.runAsync(
      `INSERT INTO parties (id, name, mobile, address, gstNumber, email, panNumber, openingBalance, currentBalance, partyType, balanceType, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, party.name, party.mobile || '', party.address || '', party.gstNumber || '', party.email || '', party.panNumber || '', party.openingBalance, currentBalance, party.partyType, party.balanceType, createdAt]
    );
  }

  return newParty;
};

export const getAllParties = async (): Promise<Party[]> => {
  if (Platform.OS === 'web') {
    const data = getInMemoryData();
    return [...data.parties].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  const db = getDatabase();
  if (db) {
    const result = await db.getAllAsync<Party>('SELECT * FROM parties ORDER BY createdAt DESC');
    return result;
  }
  return [];
};

export const getPartyById = async (id: string): Promise<Party | null> => {
  if (Platform.OS === 'web') {
    const data = getInMemoryData();
    return data.parties.find((p: Party) => p.id === id) || null;
  }

  const db = getDatabase();
  if (db) {
    const result = await db.getFirstAsync<Party>('SELECT * FROM parties WHERE id = ?', [id]);
    return result || null;
  }
  return null;
};

export const updateParty = async (id: string, party: Partial<Party>): Promise<void> => {
  if (Platform.OS === 'web') {
    const data = getInMemoryData();
    const index = data.parties.findIndex((p: Party) => p.id === id);
    if (index !== -1) {
      data.parties[index] = { ...data.parties[index], ...party };
    }
    return;
  }

  const db = getDatabase();
  if (db) {
    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(party).forEach(([key, value]) => {
      if (key !== 'id' && key !== 'createdAt' && value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });

    if (fields.length > 0) {
      values.push(id);
      await db.runAsync(`UPDATE parties SET ${fields.join(', ')} WHERE id = ?`, values);
    }
  }
};

export const updatePartyBalance = async (partyId: string, amount: number, type: 'add' | 'subtract'): Promise<void> => {
  if (Platform.OS === 'web') {
    const data = getInMemoryData();
    const party = data.parties.find((p: Party) => p.id === partyId);
    if (party) {
      party.currentBalance = type === 'add' ? party.currentBalance + amount : party.currentBalance - amount;
    }
    return;
  }

  const db = getDatabase();
  if (db) {
    const operator = type === 'add' ? '+' : '-';
    await db.runAsync(`UPDATE parties SET currentBalance = currentBalance ${operator} ? WHERE id = ?`, [amount, partyId]);
  }
};

export const deleteParty = async (id: string): Promise<void> => {
  if (Platform.OS === 'web') {
    const data = getInMemoryData();
    data.parties = data.parties.filter((p: Party) => p.id !== id);
    return;
  }

  const db = getDatabase();
  if (db) {
    await db.runAsync('DELETE FROM parties WHERE id = ?', [id]);
  }
};
