import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sp_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getWhatsAppUrl = (phone?: string, message?: string) => {
  const digits = (phone || '').replace(/\D/g, '');
  const formatted = digits.length === 10 ? `91${digits}` : digits;
  const text = encodeURIComponent(message || 'Jay Maa Umiya! Contacting via Satapara Parivar Directory.');
  return `https://wa.me/${formatted}?text=${text}`;
};
