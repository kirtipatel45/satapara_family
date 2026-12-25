import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { COLORS } from '../theme/colors';
import type { RootState } from '../store';
import { pick, type Family } from '../types';

export const FamiliesScreen: React.FC<{ navigation: { navigate: (screen: string, params?: object) => void } }> = ({ navigation }) => {
  const { lang, darkMode } = useSelector((s: RootState) => s.prefs);
  const [search, setSearch] = useState('');
  const [families, setFamilies] = useState<Family[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get('/families', { params: { search, limit: 30 } })
      .then((res) => setFamilies(res.data.data.items))
      .catch(() => setFamilies([]))
      .finally(() => setLoading(false));
  }, [search]);

  const bg = darkMode ? COLORS.darkBg : COLORS.cream;
  const surface = darkMode ? COLORS.darkSurface : COLORS.surface;
  const textColor = darkMode ? COLORS.darkText : COLORS.text;
  const muted = darkMode ? '#B8A8A0' : COLORS.muted;

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <View style={{ padding: 16, backgroundColor: COLORS.maroon }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFDF9', borderRadius: 12, paddingHorizontal: 12 }}>
          <Ionicons name="search" size={18} color={COLORS.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={lang === 'gu' ? 'પરિવાર મોભી, ગામ અથવા ID શોધો...' : 'Search family head, village, ID...'}
            placeholderTextColor="#8E7A74"
            style={{ flex: 1, paddingVertical: 10, paddingHorizontal: 8, color: COLORS.text }}
          />
        </View>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.maroon} size="large" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={families}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', color: muted, marginTop: 40 }}>
              {lang === 'gu' ? 'કોઈ પરિવાર મળ્યો નથી.' : 'No families found.'}
            </Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => navigation.navigate('FamilyDetail', { familyId: item.familyId })}
              style={{ backgroundColor: surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: darkMode ? COLORS.darkBorder : COLORS.border }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: COLORS.gold }}>{item.familyId}</Text>
                <View style={{ backgroundColor: COLORS.forestSoft, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
                  <Text style={{ fontSize: 10, fontWeight: '700', color: COLORS.forest }}>✓ VERIFIED</Text>
                </View>
              </View>
              <Text style={{ fontSize: 17, fontWeight: '800', color: textColor, marginTop: 4 }}>
                {pick(lang, item.headNameEn, item.headNameGu)}
              </Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                <Text style={{ fontSize: 12, color: muted }}>
                  <Ionicons name="location-outline" size={12} /> {pick(lang, item.villageNameEn, item.villageNameGu)} • {pick(lang, item.currentCityEn, item.currentCityGu)}
                </Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.forest }}>
                  {item.memberCount} {lang === 'gu' ? 'સભ્યો' : 'Members'}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
};
