import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { api, makeCall, openWhatsApp } from '../services/api';
import { COLORS } from '../theme/colors';
import type { RootState } from '../store';
import { pick, type Family, type Member } from '../types';

export const FamilyDetailScreen: React.FC<{ route: { params: { familyId: string } } }> = ({ route }) => {
  const { familyId } = route.params;
  const { lang, darkMode } = useSelector((s: RootState) => s.prefs);
  const [family, setFamily] = useState<Family | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/families/${familyId}`)
      .then((res) => {
        setFamily(res.data.data.family);
        setMembers(res.data.data.members);
      })
      .finally(() => setLoading(false));
  }, [familyId]);

  const bg = darkMode ? COLORS.darkBg : COLORS.cream;
  const surface = darkMode ? COLORS.darkSurface : COLORS.surface;
  const textColor = darkMode ? COLORS.darkText : COLORS.text;
  const muted = darkMode ? '#B8A8A0' : COLORS.muted;

  if (loading || !family) {
    return (
      <View style={{ flex: 1, backgroundColor: bg, justifyContent: 'center' }}>
        <ActivityIndicator color={COLORS.maroon} size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: bg }} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <View style={{ backgroundColor: surface, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: darkMode ? COLORS.darkBorder : COLORS.border }}>
        <Text style={{ fontSize: 12, fontWeight: '800', color: COLORS.gold }}>{family.familyId}</Text>
        <Text style={{ fontSize: 22, fontWeight: '800', color: textColor, marginTop: 4 }}>
          {pick(lang, family.familyNameEn, family.familyNameGu)}
        </Text>
        <Text style={{ fontSize: 13, color: muted, marginTop: 6 }}>{pick(lang, family.addressEn, family.addressGu)}</Text>
        <Text style={{ fontSize: 12, color: COLORS.forest, fontWeight: '700', marginTop: 8 }}>
          {pick(lang, family.villageNameEn, family.villageNameGu)} • Gotra: {family.gotra || 'Kashyap'}
        </Text>

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <TouchableOpacity onPress={() => makeCall(family.primaryPhone)} style={{ flex: 1, backgroundColor: COLORS.maroon, borderRadius: 12, paddingVertical: 11, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
            <Ionicons name="call" size={16} color="#FFFDF9" />
            <Text style={{ color: '#FFFDF9', fontWeight: '700' }}>{lang === 'gu' ? 'કોલ' : 'Call'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => openWhatsApp(family.whatsappNumber || family.primaryPhone)} style={{ flex: 1, backgroundColor: COLORS.forest, borderRadius: 12, paddingVertical: 11, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
            <Ionicons name="logo-whatsapp" size={16} color="#FFFDF9" />
            <Text style={{ color: '#FFFDF9', fontWeight: '700' }}>WhatsApp</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={{ fontSize: 18, fontWeight: '800', color: darkMode ? COLORS.goldLight : COLORS.maroon }}>
        {lang === 'gu' ? `પરિવારના સભ્યો (${members.length})` : `Family Members (${members.length})`}
      </Text>

      {members.map((m) => (
        <View key={m.id} style={{ backgroundColor: surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: darkMode ? COLORS.darkBorder : COLORS.border }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: COLORS.gold }}>{m.memberId} • Gen {m.generation}</Text>
            <Text style={{ fontSize: 11, fontWeight: '800', color: '#B91C1C' }}>{m.bloodGroup}</Text>
          </View>
          <Text style={{ fontSize: 16, fontWeight: '800', color: textColor, marginTop: 2 }}>
            {pick(lang, m.fullNameEn, m.fullNameGu)}
          </Text>
          <Text style={{ fontSize: 12, color: COLORS.forest, fontWeight: '600' }}>
            {pick(lang, m.relationToHeadEn, m.relationToHeadGu)}
          </Text>
          {(m.educationEn || m.occupationEn) && (
            <Text style={{ fontSize: 12, color: muted, marginTop: 4 }}>
              {m.educationEn || '—'}  •  {m.occupationEn || '—'}
            </Text>
          )}
        </View>
      ))}
    </ScrollView>
  );
};
