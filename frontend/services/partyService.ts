import { getDatabase } from './database';
import { Party } from '../types';

export const createParty = async (party: Omit<Party, 'id' | 'createdAt' | 'currentBalance'>): Promise<Party> => {
  const db = getDatabase();
  const id = Date.now().toString();
  const createdAt = new Date().toISOString();
  const currentBalance = party.openingBalance;

  await db.runAsync(
    `INSERT INTO parties (id, name, mobile, address, gstNumber, email, panNumber, openingBalance, currentBalance, partyType, balanceType, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, party.name, party.mobile || '', party.address || '', party.gstNumber || '', party.email || '', party.panNumber || '', party.openingBalance, currentBalance, party.partyType, party.balanceType, createdAt]
  );

  return { ...party, id, createdAt, currentBalance };
};

export const getAllParties = async (): Promise<Party[]> => {
  const db = getDatabase();
  const result = await db.getAllAsync<Party>('SELECT * FROM parties ORDER BY createdAt DESC');
  return result;
};

export const getPartyById = async (id: string): Promise<Party | null> => {
  const db = getDatabase();
  const result = await db.getFirstAsync<Party>('SELECT * FROM parties WHERE id = ?', [id]);
  return result || null;
};

export const updateParty = async (id: string, party: Partial<Party>): Promise<void> => {
  const db = getDatabase();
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
};

export const updatePartyBalance = async (partyId: string, amount: number, type: 'add' | 'subtract'): Promise<void> => {
  const db = getDatabase();
  const operator = type === 'add' ? '+' : '-';
  await db.runAsync(`UPDATE parties SET currentBalance = currentBalance ${operator} ? WHERE id = ?`, [amount, partyId]);
};

export const deleteParty = async (id: string): Promise<void> => {
  const db = getDatabase();
  await db.runAsync('DELETE FROM parties WHERE id = ?', [id]);
};
