import React, { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../services/api';
import { setAuth, type RootState } from '../store';
import { COLORS } from '../theme/colors';

export const ProfileScreen: React.FC = () => {
  const { user } = useSelector((s: RootState) => s.auth);
  const { lang, darkMode } = useSelector((s: RootState) => s.prefs);
  const dispatch = useDispatch();
  const [phone, setPhone] = useState('9825011001');
  const [password, setPassword] = useState('Parivar@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const bg = darkMode ? COLORS.darkBg : COLORS.cream;
  const surface = darkMode ? COLORS.darkSurface : COLORS.surface;
  const textColor = darkMode ? COLORS.darkText : COLORS.text;
  const muted = darkMode ? '#B8A8A0' : COLORS.muted;

  const login = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { phone, password });
      dispatch(setAuth(res.data.data));
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: bg }} contentContainerStyle={{ padding: 16, gap: 16 }}>
      {user ? (
        <View style={{ backgroundColor: surface, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: darkMode ? COLORS.darkBorder : COLORS.border, gap: 8 }}>
          <Text style={{ fontSize: 11, fontWeight: '800', color: COLORS.gold }}>{user.familyId || 'ADMIN'} • {user.role.toUpperCase()}</Text>
          <Text style={{ fontSize: 22, fontWeight: '800', color: textColor }}>{lang === 'gu' ? user.fullNameGu : user.fullNameEn}</Text>
          <Text style={{ fontSize: 13, color: muted }}>Mobile: {user.phone}</Text>
          <Text style={{ fontSize: 12, color: COLORS.forest, fontWeight: '700' }}>Status: {user.status.toUpperCase()}</Text>
          <TouchableOpacity
            onPress={() => dispatch({ type: 'auth/clearAuth' })}
            style={{ marginTop: 12, backgroundColor: '#FEE2E2', borderRadius: 12, paddingVertical: 12, alignItems: 'center' }}
          >
            <Text style={{ color: '#B91C1C', fontWeight: '800' }}>{lang === 'gu' ? 'લોગઆઉટ' : 'Sign Out'}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ backgroundColor: surface, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: darkMode ? COLORS.darkBorder : COLORS.border, gap: 12 }}>
          <Text style={{ fontSize: 20, fontWeight: '800', color: textColor }}>
            {lang === 'gu' ? 'સભ્ય લોગિન' : 'Member Sign In'}
          </Text>
          {error ? <Text style={{ color: '#B91C1C', fontSize: 12 }}>{error}</Text> : null}
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="Mobile number"
            keyboardType="phone-pad"
            style={{ borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 12, backgroundColor: '#FFF', color: COLORS.text }}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            secureTextEntry
            style={{ borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 12, backgroundColor: '#FFF', color: COLORS.text }}
          />
          <TouchableOpacity
            onPress={login}
            disabled={loading}
            style={{ backgroundColor: COLORS.maroon, borderRadius: 12, paddingVertical: 13, alignItems: 'center' }}
          >
            <Text style={{ color: '#FFFDF9', fontWeight: '800' }}>{loading ? 'Signing in...' : 'Sign In'}</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 11, color: muted, textAlign: 'center' }}>
            Demo: 9825011001 / Parivar@123
          </Text>
        </View>
      )}

      {/* App Preferences */}
      <View style={{ backgroundColor: surface, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: darkMode ? COLORS.darkBorder : COLORS.border, gap: 12 }}>
        <Text style={{ fontSize: 16, fontWeight: '800', color: textColor }}>
          {lang === 'gu' ? 'એપ્લિકેશન સેટિંગ્સ' : 'App Preferences'}
        </Text>
        <TouchableOpacity
          onPress={() => dispatch({ type: 'prefs/toggleLang' })}
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 }}
        >
          <Text style={{ fontSize: 14, color: textColor, fontWeight: '600' }}>Language / ભાષા</Text>
          <Text style={{ fontSize: 13, color: COLORS.maroon, fontWeight: '800' }}>{lang === 'gu' ? 'ગુજરાતી → EN' : 'English → ગુ'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => dispatch({ type: 'prefs/toggleDarkMode' })}
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 }}
        >
          <Text style={{ fontSize: 14, color: textColor, fontWeight: '600' }}>Theme Mode</Text>
          <Text style={{ fontSize: 13, color: COLORS.maroon, fontWeight: '800' }}>{darkMode ? 'Dark' : 'Light'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};
