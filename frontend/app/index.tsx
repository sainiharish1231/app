import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getAllParties } from '../services/partyService';
import { Party } from '../types';

export default function Index() {
  const router = useRouter();
  const [parties, setParties] = useState<Party[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const loadParties = async () => {
    try {
      const data = await getAllParties();
      setParties(data);
    } catch (error) {
      console.error('Error loading parties:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadParties();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadParties();
    setRefreshing(false);
  };

  const filteredParties = parties.filter(party =>
    party.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    party.mobile?.includes(searchQuery)
  );

  const formatBalance = (balance: number, type: string) => {
    const sign = type === 'Credit' ? '+' : '-';
    return `${sign}₹${Math.abs(balance).toFixed(2)}`;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#7e22ce" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Party Manager</Text>
        <Text style={styles.headerSubtitle}>Manage your business parties</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#9333ea" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search parties..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Party List */}
      <ScrollView
        style={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#9333ea']} />
        }
      >
        {filteredParties.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#d8b4fe" />
            <Text style={styles.emptyText}>No parties found</Text>
            <Text style={styles.emptySubtext}>Tap + to add your first party</Text>
          </View>
        ) : (
          filteredParties.map((party) => (
            <TouchableOpacity
              key={party.id}
              style={styles.partyCard}
              onPress={() => router.push(`/party-detail?id=${party.id}`)}
            >
              <View style={styles.partyHeader}>
                <View style={styles.partyIcon}>
                  <Ionicons name="person" size={24} color="#9333ea" />
                </View>
                <View style={styles.partyInfo}>
                  <Text style={styles.partyName}>{party.name}</Text>
                  <Text style={styles.partyType}>{party.partyType}</Text>
                </View>
              </View>
              
              <View style={styles.partyDetails}>
                {party.mobile && (
                  <View style={styles.detailRow}>
                    <Ionicons name="call-outline" size={16} color="#666" />
                    <Text style={styles.detailText}>{party.mobile}</Text>
                  </View>
                )}
                {party.email && (
                  <View style={styles.detailRow}>
                    <Ionicons name="mail-outline" size={16} color="#666" />
                    <Text style={styles.detailText}>{party.email}</Text>
                  </View>
                )}
              </View>

              <View style={styles.balanceContainer}>
                <Text style={styles.balanceLabel}>Current Balance:</Text>
                <Text
                  style={[
                    styles.balanceAmount,
                    party.balanceType === 'Credit' ? styles.creditAmount : styles.debitAmount,
                  ]}
                >
                  {formatBalance(party.currentBalance, party.balanceType)}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/add-party')}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>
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
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#e9d5ff',
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: '#333',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#9333ea',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  partyCard: {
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
  partyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  partyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f3e8ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  partyInfo: {
    flex: 1,
  },
  partyName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  partyType: {
    fontSize: 14,
    color: '#9333ea',
    marginTop: 2,
  },
  partyDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  balanceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  balanceLabel: {
    fontSize: 14,
    color: '#666',
  },
  balanceAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  creditAmount: {
    color: '#16a34a',
  },
  debitAmount: {
    color: '#dc2626',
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
