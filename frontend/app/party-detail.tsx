import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  RefreshControl,
  Alert,
} from 'react-native';
import { useFocusEffect, useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getPartyById } from '../services/partyService';
import {
  getOrdersByPartyId,
  getMaterialTransactionsByPartyId,
  getFinancialTransactionsByPartyId,
  updateOrderStatus,
} from '../services/orderService';
import { Party, Order, MaterialTransaction, FinancialTransaction } from '../types';
import { format } from 'date-fns';

type TabType = 'orders' | 'material' | 'financial';

export default function PartyDetail() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const partyId = params.id as string;

  const [party, setParty] = useState<Party | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [materialTransactions, setMaterialTransactions] = useState<MaterialTransaction[]>([]);
  const [financialTransactions, setFinancialTransactions] = useState<FinancialTransaction[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const partyData = await getPartyById(partyId);
      setParty(partyData);

      const ordersData = await getOrdersByPartyId(partyId);
      setOrders(ordersData);

      const materialData = await getMaterialTransactionsByPartyId(partyId);
      setMaterialTransactions(materialData);

      const financialData = await getFinancialTransactionsByPartyId(partyId);
      setFinancialTransactions(financialData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [partyId])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      await updateOrderStatus(orderId, status);
      Alert.alert('Success', 'Order status updated');
      loadData();
    } catch (error) {
      console.error('Error updating order:', error);
      Alert.alert('Error', 'Failed to update order status');
    }
  };

  const formatBalance = (balance: number, type: string) => {
    const sign = type === 'Credit' ? '+' : '-';
    return `${sign}₹${Math.abs(balance).toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMM yyyy, hh:mm a');
    } catch {
      return dateString;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return '#16a34a';
      case 'In Progress':
        return '#ea580c';
      default:
        return '#6b7280';
    }
  };

  if (!party) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#7e22ce" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Party Details</Text>
      </View>

      {/* Party Info Card */}
      <View style={styles.partyInfoCard}>
        <View style={styles.partyHeader}>
          <View style={styles.partyIcon}>
            <Ionicons name="person" size={32} color="#9333ea" />
          </View>
          <View style={styles.partyMainInfo}>
            <Text style={styles.partyName}>{party.name}</Text>
            <Text style={styles.partyType}>{party.partyType}</Text>
          </View>
        </View>

        {party.mobile && (
          <View style={styles.infoRow}>
            <Ionicons name="call" size={16} color="#666" />
            <Text style={styles.infoText}>{party.mobile}</Text>
          </View>
        )}
        {party.email && (
          <View style={styles.infoRow}>
            <Ionicons name="mail" size={16} color="#666" />
            <Text style={styles.infoText}>{party.email}</Text>
          </View>
        )}

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Current Balance</Text>
          <Text
            style={[
              styles.balanceAmount,
              party.balanceType === 'Credit' ? styles.creditAmount : styles.debitAmount,
            ]}
          >
            {formatBalance(party.currentBalance, party.balanceType)}
          </Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'orders' && styles.activeTab]}
          onPress={() => setActiveTab('orders')}
        >
          <Text style={[styles.tabText, activeTab === 'orders' && styles.activeTabText]}>
            Orders
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'material' && styles.activeTab]}
          onPress={() => setActiveTab('material')}
        >
          <Text style={[styles.tabText, activeTab === 'material' && styles.activeTabText]}>
            Material
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'financial' && styles.activeTab]}
          onPress={() => setActiveTab('financial')}
        >
          <Text style={[styles.tabText, activeTab === 'financial' && styles.activeTabText]}>
            Financial
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <ScrollView
        style={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#9333ea']} />
        }
      >
        {activeTab === 'orders' && (
          <View>
            {orders.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="document-text-outline" size={48} color="#d8b4fe" />
                <Text style={styles.emptyText}>No orders yet</Text>
              </View>
            ) : (
              orders.map((order) => (
                <View key={order.id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View>
                      <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                      <Text style={styles.orderType}>{order.orderType} Order</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) + '20' }]}>
                      <Text style={[styles.statusText, { color: getStatusColor(order.status) }]}>
                        {order.status}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardBody}>
                    <Text style={styles.amountLabel}>Total Amount:</Text>
                    <Text style={styles.amountValue}>₹{order.totalAmount.toFixed(2)}</Text>
                  </View>

                  {order.items && order.items.length > 0 && (
                    <View style={styles.itemsContainer}>
                      <Text style={styles.itemsTitle}>Items:</Text>
                      {order.items.map((item) => (
                        <Text key={item.id} style={styles.itemText}>
                          • {item.itemName} - {item.quantity} × ₹{item.price}
                        </Text>
                      ))}
                    </View>
                  )}

                  <Text style={styles.dateText}>{formatDate(order.createdAt)}</Text>

                  {order.status !== 'Completed' && (
                    <View style={styles.actionButtons}>
                      {order.status === 'Pending' && (
                        <TouchableOpacity
                          style={styles.actionButton}
                          onPress={() => handleUpdateOrderStatus(order.id, 'In Progress')}
                        >
                          <Text style={styles.actionButtonText}>Start</Text>
                        </TouchableOpacity>
                      )}
                      {order.status === 'In Progress' && (
                        <TouchableOpacity
                          style={[styles.actionButton, styles.completeButton]}
                          onPress={() => handleUpdateOrderStatus(order.id, 'Completed')}
                        >
                          <Text style={styles.actionButtonText}>Complete</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === 'material' && (
          <View>
            {materialTransactions.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="cube-outline" size={48} color="#d8b4fe" />
                <Text style={styles.emptyText}>No material transactions</Text>
              </View>
            ) : (
              materialTransactions.map((transaction) => (
                <View key={transaction.id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Ionicons name="cube" size={24} color="#9333ea" />
                    <Text style={styles.transactionType}>{transaction.transactionType}</Text>
                  </View>
                  {transaction.description && (
                    <Text style={styles.description}>{transaction.description}</Text>
                  )}
                  {transaction.orderDetails && (
                    <Text style={styles.orderRef}>Order: {transaction.orderDetails.orderNumber}</Text>
                  )}
                  <Text style={styles.dateText}>{formatDate(transaction.createdAt)}</Text>
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === 'financial' && (
          <View>
            {financialTransactions.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="cash-outline" size={48} color="#d8b4fe" />
                <Text style={styles.emptyText}>No financial transactions</Text>
              </View>
            ) : (
              financialTransactions.map((transaction) => (
                <View key={transaction.id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Ionicons name="cash" size={24} color="#9333ea" />
                    <Text style={styles.transactionType}>{transaction.transactionType}</Text>
                  </View>
                  <View style={styles.cardBody}>
                    <Text style={styles.amountLabel}>Amount:</Text>
                    <Text style={styles.amountValue}>₹{transaction.amount.toFixed(2)}</Text>
                  </View>
                  {transaction.paymentMethod && (
                    <Text style={styles.paymentMethod}>Payment: {transaction.paymentMethod}</Text>
                  )}
                  {transaction.description && (
                    <Text style={styles.description}>{transaction.description}</Text>
                  )}
                  {transaction.orderDetails && (
                    <Text style={styles.orderRef}>Order: {transaction.orderDetails.orderNumber}</Text>
                  )}
                  <Text style={styles.dateText}>{formatDate(transaction.createdAt)}</Text>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button */}
      {activeTab === 'orders' && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push(`/add-order?partyId=${partyId}`)}
        >
          <Ionicons name="add" size={32} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#7e22ce',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  partyInfoCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  partyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  partyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f3e8ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  partyMainInfo: {
    flex: 1,
  },
  partyName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  partyType: {
    fontSize: 14,
    color: '#9333ea',
    marginTop: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  balanceCard: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    color: '#666',
  },
  balanceAmount: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  creditAmount: {
    color: '#16a34a',
  },
  debitAmount: {
    color: '#dc2626',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: '#9333ea',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#fff',
  },
  contentContainer: {
    flex: 1,
    padding: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#9333ea',
    marginTop: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  orderType: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  amountLabel: {
    fontSize: 14,
    color: '#666',
  },
  amountValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  itemsContainer: {
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  itemsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  itemText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#ea580c',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  completeButton: {
    backgroundColor: '#16a34a',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  transactionType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  orderRef: {
    fontSize: 12,
    color: '#9333ea',
    marginBottom: 4,
  },
  paymentMethod: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#9333ea',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});
