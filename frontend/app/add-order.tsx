import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { createOrder } from '../services/orderService';
import { OrderType, OrderStatus } from '../types';

interface OrderItemInput {
  itemName: string;
  quantity: string;
  price: string;
}

export default function AddOrder() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const partyId = params.partyId as string;

  const [orderType, setOrderType] = useState<OrderType>('Purchase');
  const [status, setStatus] = useState<OrderStatus>('Pending');
  const [items, setItems] = useState<OrderItemInput[]>([
    { itemName: '', quantity: '', price: '' },
  ]);
  const [loading, setLoading] = useState(false);

  const addItem = () => {
    setItems([...items, { itemName: '', quantity: '', price: '' }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const updateItem = (index: number, field: keyof OrderItemInput, value: string) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const calculateTotal = () => {
    return items.reduce((total, item) => {
      const quantity = parseFloat(item.quantity) || 0;
      const price = parseFloat(item.price) || 0;
      return total + quantity * price;
    }, 0);
  };

  const handleSubmit = async () => {
    // Validate items
    const validItems = items.filter(
      (item) => item.itemName.trim() && item.quantity && item.price
    );

    if (validItems.length === 0) {
      Alert.alert('Error', 'Please add at least one item with all details');
      return;
    }

    try {
      setLoading(true);
      const totalAmount = calculateTotal();
      const orderItems = validItems.map((item) => ({
        itemName: item.itemName,
        quantity: parseFloat(item.quantity),
        price: parseFloat(item.price),
        amount: parseFloat(item.quantity) * parseFloat(item.price),
      }));

      await createOrder(
        {
          partyId,
          orderType,
          totalAmount,
          status,
        },
        orderItems
      );

      Alert.alert('Success', 'Order created successfully');
      router.back();
    } catch (error) {
      console.error('Error creating order:', error);
      Alert.alert('Error', 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  const OrderTypeButton = ({ type }: { type: OrderType }) => (
    <TouchableOpacity
      style={[
        styles.optionButton,
        orderType === type && styles.optionButtonActive,
      ]}
      onPress={() => setOrderType(type)}
    >
      <Text
        style={[
          styles.optionButtonText,
          orderType === type && styles.optionButtonTextActive,
        ]}
      >
        {type}
      </Text>
    </TouchableOpacity>
  );

  const StatusButton = ({ statusType }: { statusType: OrderStatus }) => (
    <TouchableOpacity
      style={[
        styles.statusButton,
        status === statusType && styles.statusButtonActive,
      ]}
      onPress={() => setStatus(statusType)}
    >
      <Text
        style={[
          styles.statusButtonText,
          status === statusType && styles.statusButtonTextActive,
        ]}
      >
        {statusType}
      </Text>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor="#7e22ce" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Order</Text>
      </View>

      <ScrollView style={styles.formContainer}>
        {/* Order Type */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Order Type *</Text>
          <View style={styles.optionContainer}>
            <OrderTypeButton type="Purchase" />
            <OrderTypeButton type="Sale" />
          </View>
        </View>

        {/* Status */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Status *</Text>
          <View style={styles.statusContainer}>
            <StatusButton statusType="Pending" />
            <StatusButton statusType="In Progress" />
          </View>
          <Text style={styles.helperText}>
            {status === 'In Progress' ? 'Material transaction will be created' : ''}
          </Text>
        </View>

        {/* Items */}
        <View style={styles.inputGroup}>
          <View style={styles.sectionHeader}>
            <Text style={styles.label}>Order Items *</Text>
            <TouchableOpacity onPress={addItem} style={styles.addButton}>
              <Ionicons name="add-circle" size={24} color="#9333ea" />
            </TouchableOpacity>
          </View>

          {items.map((item, index) => (
            <View key={index} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemNumber}>Item {index + 1}</Text>
                {items.length > 1 && (
                  <TouchableOpacity onPress={() => removeItem(index)}>
                    <Ionicons name="trash-outline" size={20} color="#dc2626" />
                  </TouchableOpacity>
                )}
              </View>

              <TextInput
                style={styles.input}
                placeholder="Item name"
                value={item.itemName}
                onChangeText={(text) => updateItem(index, 'itemName', text)}
              />

              <View style={styles.itemRow}>
                <View style={styles.itemInputHalf}>
                  <Text style={styles.inputLabel}>Quantity</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0"
                    keyboardType="decimal-pad"
                    value={item.quantity}
                    onChangeText={(text) => updateItem(index, 'quantity', text)}
                  />
                </View>
                <View style={styles.itemInputHalf}>
                  <Text style={styles.inputLabel}>Price</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                    value={item.price}
                    onChangeText={(text) => updateItem(index, 'price', text)}
                  />
                </View>
              </View>

              {item.quantity && item.price && (
                <View style={styles.itemTotal}>
                  <Text style={styles.itemTotalLabel}>Amount:</Text>
                  <Text style={styles.itemTotalValue}>
                    ₹{(parseFloat(item.quantity) * parseFloat(item.price)).toFixed(2)}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Total */}
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalValue}>₹{calculateTotal().toFixed(2)}</Text>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Creating...' : 'Create Order'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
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
  formContainer: {
    flex: 1,
    padding: 16,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  optionContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  optionButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#9333ea',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  optionButtonActive: {
    backgroundColor: '#9333ea',
  },
  optionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9333ea',
  },
  optionButtonTextActive: {
    color: '#fff',
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  statusButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#9333ea',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  statusButtonActive: {
    backgroundColor: '#9333ea',
  },
  statusButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9333ea',
  },
  statusButtonTextActive: {
    color: '#fff',
  },
  helperText: {
    fontSize: 12,
    color: '#ea580c',
    marginTop: 4,
    fontWeight: '500',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addButton: {
    padding: 4,
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9333ea',
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 12,
  },
  itemRow: {
    flexDirection: 'row',
    gap: 8,
  },
  itemInputHalf: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  itemTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  itemTotalLabel: {
    fontSize: 14,
    color: '#666',
  },
  itemTotalValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  totalCard: {
    backgroundColor: '#9333ea',
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  submitButton: {
    backgroundColor: '#9333ea',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 40,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
