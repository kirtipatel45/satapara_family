import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Lang, User } from '../types';

const savedToken = localStorage.getItem('sp_token');
const savedUser = localStorage.getItem('sp_user');
const savedLang = (localStorage.getItem('sp_lang') as Lang) || 'gu';
const savedTheme = localStorage.getItem('sp_theme') || 'light';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: savedToken as string | null,
    user: savedUser ? (JSON.parse(savedUser) as User) : null,
  },
  reducers: {
    setCredentials(state, action: PayloadAction<{ token: string; user: User }>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      localStorage.setItem('sp_token', action.payload.token);
      localStorage.setItem('sp_user', JSON.stringify(action.payload.user));
    },
    logout(state) {
      state.token = null;
      state.user = null;
      localStorage.removeItem('sp_token');
      localStorage.removeItem('sp_user');
    },
  },
});

const prefsSlice = createSlice({
  name: 'prefs',
  initialState: {
    lang: savedLang,
    darkMode: savedTheme === 'dark',
  },
  reducers: {
    setLang(state, action: PayloadAction<Lang>) {
      state.lang = action.payload;
      localStorage.setItem('sp_lang', action.payload);
    },
    toggleLang(state) {
      state.lang = state.lang === 'gu' ? 'en' : 'gu';
      localStorage.setItem('sp_lang', state.lang);
    },
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
      localStorage.setItem('sp_theme', state.darkMode ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', state.darkMode);
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export const { setLang, toggleLang, toggleDarkMode } = prefsSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    prefs: prefsSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
