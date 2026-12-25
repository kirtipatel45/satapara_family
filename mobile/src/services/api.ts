import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Linking } from 'react-native';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || 'http://10.0.2.2:5000/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('sp_mobile_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function openWhatsApp(phone?: string, message?: string) {
  const digits = (phone || '').replace(/\D/g, '');
  const formatted = digits.length === 10 ? `91${digits}` : digits;
  const text = encodeURIComponent(message || 'Jay Maa Umiya! Contacting via Satapara Parivar App.');
  Linking.openURL(`https://wa.me/${formatted}?text=${text}`).catch(() => {});
}

export function makeCall(phone?: string) {
  if (!phone) return;
  Linking.openURL(`tel:${phone}`).catch(() => {});
}
