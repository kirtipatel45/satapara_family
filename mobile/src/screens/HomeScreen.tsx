import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { COLORS } from '../theme/colors';
import type { RootState } from '../store';
import { pick } from '../types';

export const HomeScreen: React.FC<{ navigation: { navigate: (screen: string, params?: object) => void } }> = ({ navigation }) => {
  const { lang, darkMode } = useSelector((s: RootState) => s.prefs);
  const [data, setData] = useState<{
    stats: { totalFamilies: number; totalMembers: number; totalVillages: number; totalBloodDonors: number };
    latestNews: Array<{ id: string; titleEn: string; titleGu: string; summaryEn: string; summaryGu: string; publishedAt: string }>;
    upcomingEvents: Array<{ id: string; titleEn: string; titleGu: string; eventDate: string; venueEn: string; venueGu: string }>;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/dashboard/overview')
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const bg = darkMode ? COLORS.darkBg : COLORS.cream;
  const surface = darkMode ? COLORS.darkSurface : COLORS.surface;
  const textColor = darkMode ? COLORS.darkText : COLORS.text;
  const muted = darkMode ? '#B8A8A0' : COLORS.muted;

  const quickActions = [
    { key: 'families', labelEn: 'Families', labelGu: 'પરિવાર', icon: 'people', color: COLORS.maroon, target: 'Families' },
    { key: 'blood', labelEn: 'Blood', labelGu: 'રક્તદાતા', icon: 'water', color: '#B91C1C', target: 'Directory', params: { section: 'blood' } },
    { key: 'matri', labelEn: 'Matrimony', labelGu: 'લગ્ન વિષયક', icon: 'heart', color: '#9D174D', target: 'Directory', params: { section: 'matrimonial' } },
    { key: 'biz', labelEn: 'Business', labelGu: 'વ્યવસાય', icon: 'briefcase', color: COLORS.forest, target: 'Directory', params: { section: 'businesses' } },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: bg }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={COLORS.maroon} />}
    >
      {/* Hero Banner */}
      <View style={{ backgroundColor: COLORS.maroon, padding: 22, paddingTop: 26, borderBottomWidth: 3, borderBottomColor: COLORS.gold }}>
        <Text style={{ color: COLORS.goldLight, fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>
          {lang === 'gu' ? 'જય મા ઉમિયા • કડવા પાટીદાર' : 'JAY MAA UMIYA • KADVA PATIDAR'}
        </Text>
        <Text style={{ color: '#FFFDF9', fontSize: 26, fontWeight: '800', marginTop: 4 }}>
          {lang === 'gu' ? 'સાતાપરા પરિવાર' : 'SATAPARA PARIVAR'}
        </Text>
        <Text style={{ color: COLORS.goldLight, fontSize: 13, marginTop: 4, fontStyle: 'italic' }}>
          “એક પરિવાર, એક ઓળખ, એક નેટવર્ક”
        </Text>
      </View>

      <View style={{ padding: 16, gap: 18 }}>
        {/* Stats Row */}
        {loading && !data ? (
          <ActivityIndicator color={COLORS.maroon} size="large" style={{ marginVertical: 24 }} />
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {[
              { label: lang === 'gu' ? 'પરિવારો' : 'Families', val: data?.stats.totalFamilies ?? 0, color: COLORS.maroon },
              { label: lang === 'gu' ? 'સભ્યો' : 'Members', val: data?.stats.totalMembers ?? 0, color: COLORS.forest },
              { label: lang === 'gu' ? 'ગામો' : 'Villages', val: data?.stats.totalVillages ?? 0, color: COLORS.gold },
              { label: lang === 'gu' ? 'રક્તદાતા' : 'Donors', val: data?.stats.totalBloodDonors ?? 0, color: '#B91C1C' },
            ].map((s) => (
              <View key={s.label} style={{ flex: 1, minWidth: '45%', backgroundColor: surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: darkMode ? COLORS.darkBorder : COLORS.border }}>
                <Text style={{ fontSize: 24, fontWeight: '800', color: s.color }}>{s.val}</Text>
                <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>{s.label}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Quick Actions */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
          {quickActions.map((qa) => (
            <TouchableOpacity
              key={qa.key}
              onPress={() => navigation.navigate(qa.target, qa.params)}
              style={{ flex: 1, alignItems: 'center', backgroundColor: surface, borderRadius: 16, paddingVertical: 14, borderWidth: 1, borderColor: darkMode ? COLORS.darkBorder : COLORS.border }}
            >
              <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: `${qa.color}1A`, alignItems: 'center', justifyContent: 'center', marginBottom: 6 }}>
                <Ionicons name={qa.icon as keyof typeof Ionicons.glyphMap} size={20} color={qa.color} />
              </View>
              <Text style={{ fontSize: 11, fontWeight: '700', color: textColor }}>
                {lang === 'gu' ? qa.labelGu : qa.labelEn}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Latest News */}
        <View>
          <Text style={{ fontSize: 18, fontWeight: '800', color: darkMode ? COLORS.goldLight : COLORS.maroon, marginBottom: 10 }}>
            {lang === 'gu' ? 'તાજા સમાજ સમાચાર' : 'Latest Community News'}
          </Text>
          {(data?.latestNews || []).map((n) => (
            <View key={n.id} style={{ backgroundColor: surface, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: darkMode ? COLORS.darkBorder : COLORS.border }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: textColor }}>{pick(lang, n.titleEn, n.titleGu)}</Text>
              <Text style={{ fontSize: 12, color: muted, marginTop: 4 }} numberOfLines={2}>{pick(lang, n.summaryEn, n.summaryGu)}</Text>
              <Text style={{ fontSize: 10, color: COLORS.gold, fontWeight: '700', marginTop: 6 }}>{n.publishedAt.slice(0, 10)}</Text>
            </View>
          ))}
        </View>

        {/* Upcoming Events */}
        <View>
          <Text style={{ fontSize: 18, fontWeight: '800', color: darkMode ? COLORS.goldLight : COLORS.maroon, marginBottom: 10 }}>
            {lang === 'gu' ? 'આગામી કાર્યક્રમો' : 'Upcoming Events'}
          </Text>
          {(data?.upcomingEvents || []).map((e) => (
            <View key={e.id} style={{ backgroundColor: surface, borderRadius: 16, padding: 14, marginBottom: 10, flexDirection: 'row', gap: 12, alignItems: 'center', borderWidth: 1, borderColor: darkMode ? COLORS.darkBorder : COLORS.border }}>
              <View style={{ backgroundColor: COLORS.maroon, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center' }}>
                <Text style={{ color: '#FFFDF9', fontSize: 16, fontWeight: '800' }}>{e.eventDate.slice(8, 10)}</Text>
                <Text style={{ color: COLORS.goldLight, fontSize: 10 }}>{e.eventDate.slice(0, 7)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: textColor }}>{pick(lang, e.titleEn, e.titleGu)}</Text>
                <Text style={{ fontSize: 12, color: muted, marginTop: 2 }}>{pick(lang, e.venueEn, e.venueGu)}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};
