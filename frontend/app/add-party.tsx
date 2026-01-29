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
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { createParty } from '../services/partyService';
import { PartyType, BalanceType } from '../types';

export default function AddParty() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    address: '',
    gstNumber: '',
    panNumber: '',
    openingBalance: '0',
    partyType: 'Customer' as PartyType,
    balanceType: 'Credit' as BalanceType,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Party name is required');
      return;
    }

    try {
      setLoading(true);
      await createParty({
        name: formData.name,
        mobile: formData.mobile,
        email: formData.email,
        address: formData.address,
        gstNumber: formData.gstNumber,
        panNumber: formData.panNumber,
        openingBalance: parseFloat(formData.openingBalance) || 0,
        partyType: formData.partyType,
        balanceType: formData.balanceType,
      });
      Alert.alert('Success', 'Party created successfully');
      router.back();
    } catch (error) {
      console.error('Error creating party:', error);
      Alert.alert('Error', 'Failed to create party');
    } finally {
      setLoading(false);
    }
  };

  const PartyTypeButton = ({ type }: { type: PartyType }) => (
    <TouchableOpacity
      style={[
        styles.optionButton,
        formData.partyType === type && styles.optionButtonActive,
      ]}
      onPress={() => setFormData({ ...formData, partyType: type })}
    >
      <Text
        style={[
          styles.optionButtonText,
          formData.partyType === type && styles.optionButtonTextActive,
        ]}
      >
        {type}
      </Text>
    </TouchableOpacity>
  );

  const BalanceTypeButton = ({ type }: { type: BalanceType }) => (
    <TouchableOpacity
      style={[
        styles.optionButton,
        formData.balanceType === type && styles.optionButtonActive,
      ]}
      onPress={() => setFormData({ ...formData, balanceType: type })}
    >
      <Text
        style={[
          styles.optionButtonText,
          formData.balanceType === type && styles.optionButtonTextActive,
        ]}
      >
        {type}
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
        <Text style={styles.headerTitle}>Add New Party</Text>
      </View>

      <ScrollView style={styles.formContainer}>
        {/* Name */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Party Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter party name"
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
          />
        </View>

        {/* Mobile */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Mobile Number</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter mobile number"
            keyboardType="phone-pad"
            value={formData.mobile}
            onChangeText={(text) => setFormData({ ...formData, mobile: text })}
          />
        </View>

        {/* Email */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter email address"
            keyboardType="email-address"
            autoCapitalize="none"
            value={formData.email}
            onChangeText={(text) => setFormData({ ...formData, email: text })}
          />
        </View>

        {/* Address */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Address</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Enter address"
            multiline
            numberOfLines={3}
            value={formData.address}
            onChangeText={(text) => setFormData({ ...formData, address: text })}
          />
        </View>

        {/* GST Number */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>GST Number</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter GST number"
            autoCapitalize="characters"
            value={formData.gstNumber}
            onChangeText={(text) => setFormData({ ...formData, gstNumber: text })}
          />
        </View>

        {/* PAN Number */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>PAN Number</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter PAN number"
            autoCapitalize="characters"
            value={formData.panNumber}
            onChangeText={(text) => setFormData({ ...formData, panNumber: text })}
          />
        </View>

        {/* Party Type */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Party Type *</Text>
          <View style={styles.optionContainer}>
            <PartyTypeButton type="Customer" />
            <PartyTypeButton type="Supplier" />
            <PartyTypeButton type="Both" />
          </View>
        </View>

        {/* Opening Balance */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Opening Balance</Text>
          <TextInput
            style={styles.input}
            placeholder="0.00"
            keyboardType="decimal-pad"
            value={formData.openingBalance}
            onChangeText={(text) => setFormData({ ...formData, openingBalance: text })}
          />
        </View>

        {/* Balance Type */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Balance Type *</Text>
          <View style={styles.optionContainer}>
            <BalanceTypeButton type="Credit" />
            <BalanceTypeButton type="Debit" />
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.submitButtonText}>
            {loading ? 'Creating...' : 'Create Party'}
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
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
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
  submitButton: {
    backgroundColor: '#9333ea',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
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
