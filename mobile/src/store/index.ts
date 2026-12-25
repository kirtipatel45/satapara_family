import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Lang, User } from '../types';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: null as string | null,
    user: null as User | null,
  },
  reducers: {
    setAuth(state, action: PayloadAction<{ token: string; user: User }>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      AsyncStorage.setItem('sp_mobile_token', action.payload.token).catch(() => {});
      AsyncStorage.setItem('sp_mobile_user', JSON.stringify(action.payload.user)).catch(() => {});
    },
    clearAuth(state) {
      state.token = null;
      state.user = null;
      AsyncStorage.removeItem('sp_mobile_token').catch(() => {});
      AsyncStorage.removeItem('sp_mobile_user').catch(() => {});
    },
  },
});

const prefsSlice = createSlice({
  name: 'prefs',
  initialState: {
    lang: 'gu' as Lang,
    darkMode: false,
  },
  reducers: {
    toggleLang(state) {
      state.lang = state.lang === 'gu' ? 'en' : 'gu';
    },
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
    },
  },
});

export const { setAuth, clearAuth } = authSlice.actions;
export const { toggleLang, toggleDarkMode } = prefsSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    prefs: prefsSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
