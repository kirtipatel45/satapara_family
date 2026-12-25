import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft,
  Briefcase,
  Droplets,
  GraduationCap,
  MapPin,
  MessageCircle,
  Phone,
  Users,
} from 'lucide-react';
import { api, getWhatsAppUrl } from '../services/api';
import type { RootState } from '../store';
import { calcAge, pick, type Family, type Member } from '../types';
import { SkeletonCard } from '../components/UIHelpers';
import { t } from '../i18n/translations';

export const MemberProfilePage: React.FC = () => {
  const { memberId } = useParams();
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [member, setMember] = useState<Member | null>(null);
  const [family, setFamily] = useState<Family | null>(null);
  const [others, setOthers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/members/${memberId}`)
      .then((res) => {
        setMember(res.data.data.member);
        setFamily(res.data.data.family);
        setOthers(res.data.data.familyMembers || []);
      })
      .finally(() => setLoading(false));
  }, [memberId]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12"><SkeletonCard count={2} /></div>
    );
  }

  if (!member) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-display text-2xl font-bold">Member not found</h2>
        <Link to="/families" className="btn-maroon">Back to Families</Link>
      </div>
    );
  }

  const infoRows = [
    { label: lang === 'gu' ? 'સભ્ય ID' : 'Member ID', value: member.memberId },
    { label: lang === 'gu' ? 'પરિવાર ID' : 'Family ID', value: member.familyId },
    { label: lang === 'gu' ? 'સંબંધ' : 'Relation to Head', value: pick(lang, member.relationToHeadEn, member.relationToHeadGu) },
    { label: lang === 'gu' ? 'જાતિ / ઉંમર' : 'Gender / Age', value: `${member.gender.toUpperCase()} • ${calcAge(member.dob)} yrs` },
    { label: lang === 'gu' ? 'જન્મ તારીખ' : 'Date of Birth', value: member.dob },
    { label: lang === 'gu' ? 'વૈવાહિક સ્થિતિ' : 'Marital Status', value: member.maritalStatus.toUpperCase() },
    { label: lang === 'gu' ? 'પિતાનું નામ' : 'Father Name', value: pick(lang, member.fatherNameEn, member.fatherNameGu) || '—' },
    { label: lang === 'gu' ? 'માતાનું નામ' : 'Mother Name', value: pick(lang, member.motherNameEn, member.motherNameGu) || '—' },
    { label: lang === 'gu' ? 'જીવનસાથી' : 'Spouse', value: pick(lang, member.spouseNameEn, member.spouseNameGu) || '—' },
    { label: lang === 'gu' ? 'વતન ગામ' : 'Native Village', value: pick(lang, member.villageNameEn, member.villageNameGu) },
    { label: lang === 'gu' ? 'વ્યવસાય / કંપની' : 'Business', value: member.businessName || '—' },
    { label: lang === 'gu' ? 'રક્તદાતા' : 'Blood Donor', value: member.isBloodDonor ? (lang === 'gu' ? 'હા (ઉપલબ્ધ)' : 'Yes (Active)') : (lang === 'gu' ? 'ના' : 'No') },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link to={family ? `/families/${family.familyId}` : '/families'} className="inline-flex items-center gap-2 text-sm font-semibold text-maroon-700 dark:text-gold-300 hover:underline">
        <ArrowLeft className="h-4 w-4" /> {t('common.back', lang)}
      </Link>

      <div className="card-heritage p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start">
        <img
          src={member.photoUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80'}
          alt={member.fullNameEn}
          className="h-32 w-32 rounded-3xl object-cover border-4 border-gold-300/70 shadow-lg shrink-0"
        />
        <div className="flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-maroon-600 text-cream-50 text-xs font-bold px-2.5 py-1">{member.memberId}</span>
            <span className="rounded-full bg-rose-50 dark:bg-rose-900/40 text-rose-700 dark:text-rose-200 text-xs font-bold px-3 py-1 inline-flex items-center gap-1">
              <Droplets className="h-3.5 w-3.5" /> {member.bloodGroup}
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold text-maroon-800 dark:text-cream-50">
            {pick(lang, member.fullNameEn, member.fullNameGu)}
          </h1>
          <p className="text-sm text-[#6C5853] dark:text-[#C9B9B2]">
            {lang === 'gu' ? member.fullNameEn : member.fullNameGu}
          </p>
          <div className="flex flex-wrap gap-4 text-sm text-[#564346] dark:text-[#D1C3BC]">
            {member.educationEn && <span className="inline-flex items-center gap-1.5"><GraduationCap className="h-4 w-4 text-maroon-600" /> {pick(lang, member.educationEn, member.educationGu)}</span>}
            {member.occupationEn && <span className="inline-flex items-center gap-1.5"><Briefcase className="h-4 w-4 text-forest-600" /> {pick(lang, member.occupationEn, member.occupationGu)}</span>}
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-gold-600" /> {pick(lang, member.villageNameEn, member.villageNameGu)}</span>
          </div>
          {member.phone && (
            <div className="flex flex-wrap gap-3 pt-2">
              <a href={`tel:${member.phone}`} className="btn-maroon text-sm"><Phone className="h-4 w-4" /> {member.phone}</a>
              <a href={getWhatsAppUrl(member.whatsappNumber || member.phone)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-forest-600 hover:bg-forest-700 text-cream-50 font-semibold px-4 py-2 text-sm">
                <MessageCircle className="h-4 w-4" /> {t('common.whatsapp', lang)}
              </a>
            </div>
          )}
        </div>
      </div>

      <div className="card-heritage p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-maroon-800 dark:text-gold-100 mb-5">
          {lang === 'gu' ? 'વિગતવાર માહિતી' : 'Personal & Family Details'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {infoRows.map((r) => (
            <div key={r.label} className="p-3.5 rounded-xl bg-cream-100/70 dark:bg-white/5 border border-cream-200 dark:border-white/5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#8E7A74]">{r.label}</div>
              <div className="text-sm font-semibold text-maroon-800 dark:text-cream-50 mt-0.5">{r.value}</div>
            </div>
          ))}
        </div>
      </div>

      {others.length > 0 && (
        <div className="card-heritage p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-maroon-800 dark:text-gold-100 mb-4 flex items-center gap-2">
            <Users className="h-5 w-5 text-maroon-600" /> {lang === 'gu' ? 'અન્ય પરિવાર સભ્યો' : 'Other Family Members'}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {others.map((o) => (
              <Link key={o.id} to={`/members/${o.memberId}`} className="p-3 rounded-xl border border-cream-200 dark:border-white/10 hover:border-gold-400 flex items-center justify-between gap-2 transition">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-maroon-800 dark:text-cream-50 truncate">{pick(lang, o.fullNameEn, o.fullNameGu)}</div>
                  <div className="text-xs text-[#6C5853] dark:text-[#C9B9B2]">{pick(lang, o.relationToHeadEn, o.relationToHeadGu)}</div>
                </div>
                <span className="text-[11px] font-bold text-gold-700 dark:text-gold-300">{o.bloodGroup}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
