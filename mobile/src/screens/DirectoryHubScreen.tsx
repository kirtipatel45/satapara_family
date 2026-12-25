import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import { api, makeCall, openWhatsApp } from '../services/api';
import { COLORS } from '../theme/colors';
import type { RootState } from '../store';
import { pick } from '../types';

type Section = 'blood' | 'matrimonial' | 'businesses' | 'news';

export const DirectoryHubScreen: React.FC<{ route?: { params?: { section?: Section } } }> = ({ route }) => {
  const { lang, darkMode } = useSelector((s: RootState) => s.prefs);
  const [section, setSection] = useState<Section>(route?.params?.section || 'blood');
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (route?.params?.section) setSection(route.params.section);
  }, [route?.params?.section]);

  useEffect(() => {
    setLoading(true);
    const endpoint = section === 'blood' ? '/blood-donors' : `/${section}`;
    api
      .get(endpoint)
      .then((res) => setItems(res.data.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [section]);

  const bg = darkMode ? COLORS.darkBg : COLORS.cream;
  const surface = darkMode ? COLORS.darkSurface : COLORS.surface;
  const textColor = darkMode ? COLORS.darkText : COLORS.text;
  const muted = darkMode ? '#B8A8A0' : COLORS.muted;

  const tabs: Array<{ id: Section; label: string }> = [
    { id: 'blood', label: lang === 'gu' ? 'રક્તદાતા' : 'Blood' },
    { id: 'matrimonial', label: lang === 'gu' ? 'લગ્ન વિષયક' : 'Matrimony' },
    { id: 'businesses', label: lang === 'gu' ? 'વ્યવસાય' : 'Business' },
    { id: 'news', label: lang === 'gu' ? 'સમાચાર' : 'News' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <View style={{ flexDirection: 'row', padding: 12, gap: 8, backgroundColor: COLORS.maroon }}>
        {tabs.map((t) => (
          <TouchableOpacity
            key={t.id}
            onPress={() => setSection(t.id)}
            style={{
              flex: 1,
              paddingVertical: 8,
              borderRadius: 10,
              alignItems: 'center',
              backgroundColor: section === t.id ? COLORS.gold : 'rgba(255,255,255,0.12)',
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: section === t.id ? COLORS.maroonDark : '#FFFDF9' }}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.maroon} size="large" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
          {items.map((item) => {
            const id = String(item.id);
            const title = pick(
              lang,
              String(item.fullNameEn || item.businessNameEn || item.titleEn || ''),
              String(item.fullNameGu || item.businessNameGu || item.titleGu || '')
            );
            const subtitle = String(
              item.educationEn || item.categoryEn || item.summaryEn || `${item.villageNameEn || ''} • ${item.cityEn || ''}`
            );
            const phone = String(item.phone || item.contactPhone || '');
            return (
              <View key={id} style={{ backgroundColor: surface, borderRadius: 16, padding: 15, borderWidth: 1, borderColor: darkMode ? COLORS.darkBorder : COLORS.border }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: textColor, flex: 1 }}>{title}</Text>
                  {item.bloodGroup ? (
                    <View style={{ backgroundColor: '#B91C1C', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}>
                      <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 12 }}>{String(item.bloodGroup)}</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={{ fontSize: 12, color: muted, marginTop: 4 }}>{subtitle}</Text>
                {phone ? (
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                    <TouchableOpacity onPress={() => makeCall(phone)} style={{ flex: 1, backgroundColor: COLORS.maroon, borderRadius: 10, paddingVertical: 8, alignItems: 'center' }}>
                      <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 12 }}>Call</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => openWhatsApp(phone)} style={{ flex: 1, backgroundColor: COLORS.forest, borderRadius: 10, paddingVertical: 8, alignItems: 'center' }}>
                      <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 12 }}>WhatsApp</Text>
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
};
