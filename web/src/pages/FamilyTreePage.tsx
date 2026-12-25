import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Droplets, GitFork, MapPin, ZoomIn, ZoomOut } from 'lucide-react';
import { api } from '../services/api';
import type { RootState } from '../store';
import { calcAge, pick, type Family, type Member } from '../types';
import { EmptyState, PageBanner, SkeletonCard } from '../components/UIHelpers';

interface Generation {
  level: number;
  labelEn: string;
  labelGu: string;
  members: Member[];
}

export const FamilyTreePage: React.FC = () => {
  const lang = useSelector((s: RootState) => s.prefs.lang);
  const [params, setParams] = useSearchParams();
  const [families, setFamilies] = useState<Family[]>([]);
  const [selectedFamilyId, setSelectedFamilyId] = useState(params.get('familyId') || 'SP-FAM-0001');
  const [tree, setTree] = useState<{ family: Family; generations: Generation[]; totalMembers: number } | null>(null);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/families', { params: { limit: 50 } }).then((res) => {
      setFamilies(res.data.data.items);
    });
  }, []);

  useEffect(() => {
    if (!selectedFamilyId) return;
    setLoading(true);
    api
      .get(`/families/${selectedFamilyId}/tree`)
      .then((res) => {
        setTree(res.data.data);
        const first = res.data.data.generations?.[0]?.members?.[0] || null;
        setSelectedMember(first);
      })
      .catch(() => setTree(null))
      .finally(() => setLoading(false));
  }, [selectedFamilyId]);

  return (
    <div>
      <PageBanner
        badge={lang === 'gu' ? 'પેઢીગત વારસો' : 'Multi-Generation Lineage'}
        title={lang === 'gu' ? 'ડિજિટલ વંશવૃક્ષ' : 'Digital Family Tree'}
        subtitle={lang === 'gu' ? 'દરેક પેઢીના સભ્યોને સુંદર પદાનુક્રમમાં નિહાળો અને પરિવારનો વારસો સાચવો.' : 'Explore generations of a Satapara family interactively with member profiles and lineage links.'}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="card-heritage p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <GitFork className="h-5 w-5 text-maroon-600 shrink-0" />
            <select
              value={selectedFamilyId}
              onChange={(e) => {
                setSelectedFamilyId(e.target.value);
                setParams({ familyId: e.target.value });
              }}
              className="input-heritage max-w-md"
            >
              {families.map((f) => (
                <option key={f.familyId} value={f.familyId}>
                  {f.familyId} — {pick(lang, f.headNameEn, f.headNameGu)} ({pick(lang, f.villageNameEn, f.villageNameGu)})
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setZoom((z) => Math.max(0.75, z - 0.1))} className="btn-outline px-3 py-2" aria-label="Zoom out">
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="text-xs font-bold w-12 text-center">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom((z) => Math.min(1.25, z + 0.1))} className="btn-outline px-3 py-2" aria-label="Zoom in">
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <SkeletonCard count={3} />
        ) : !tree || tree.generations.length === 0 ? (
          <EmptyState title={lang === 'gu' ? 'વંશવૃક્ષ ઉપલબ્ધ નથી' : 'No tree records found for this family'} />
        ) : (
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Tree Canvas */}
            <div className="lg:col-span-8 card-heritage p-6 sm:p-8 heritage-pattern overflow-x-auto">
              <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }} className="transition-transform space-y-8 min-w-[460px]">
                <div className="text-center">
                  <span className="inline-block rounded-full bg-maroon-700 text-gold-200 px-5 py-1.5 text-xs font-bold shadow">
                    {pick(lang, tree.family.familyNameEn, tree.family.familyNameGu)} • {tree.family.familyId}
                  </span>
                </div>

                {tree.generations.map((gen, idx) => (
                  <div key={gen.level} className="relative">
                    {idx > 0 && (
                      <div className="mx-auto w-0.5 h-8 bg-gradient-to-b from-gold-500 to-maroon-500 -mt-8 mb-0" />
                    )}
                    <div className="text-center mb-3">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-forest-700 dark:text-gold-300 bg-cream-50 dark:bg-[#1E1618] px-3 py-1 rounded-full border border-gold-300/60">
                        {pick(lang, gen.labelEn, gen.labelGu)}
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-center gap-4">
                      {gen.members.map((m) => {
                        const active = selectedMember?.memberId === m.memberId;
                        return (
                          <button
                            key={m.memberId}
                            onClick={() => setSelectedMember(m)}
                            className={`text-left w-52 rounded-2xl p-3.5 border-2 transition-all bg-cream-50 dark:bg-[#231A1D] shadow-sm hover:shadow-heritage ${
                              active
                                ? 'border-gold-500 ring-2 ring-gold-300/50 -translate-y-0.5'
                                : m.isFamilyHead
                                ? 'border-maroon-600'
                                : 'border-cream-300 dark:border-white/15'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <img
                                src={m.photoUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80'}
                                alt={m.fullNameEn}
                                className="h-11 w-11 rounded-xl object-cover border border-gold-400/60 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-maroon-800 dark:text-cream-50 truncate">
                                  {pick(lang, m.fullNameEn, m.fullNameGu)}
                                </div>
                                <div className="text-[10px] font-semibold text-forest-600 dark:text-emerald-300">
                                  {pick(lang, m.relationToHeadEn, m.relationToHeadGu)}
                                </div>
                                <div className="text-[10px] text-[#8E7A74]">{calcAge(m.dob)} yrs • {m.bloodGroup}</div>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected Node Inspector */}
            <div className="lg:col-span-4">
              {selectedMember && (
                <div className="card-heritage p-6 sticky top-24 space-y-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={selectedMember.photoUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&q=80'}
                      alt={selectedMember.fullNameEn}
                      className="h-16 w-16 rounded-2xl object-cover border-2 border-gold-400"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-gold-700 dark:text-gold-300">{selectedMember.memberId}</span>
                      <h3 className="font-display font-bold text-lg text-maroon-800 dark:text-cream-50">
                        {pick(lang, selectedMember.fullNameEn, selectedMember.fullNameGu)}
                      </h3>
                      <p className="text-xs text-forest-600 dark:text-emerald-300 font-semibold">
                        {pick(lang, selectedMember.relationToHeadEn, selectedMember.relationToHeadGu)}
                      </p>
                    </div>
                  </div>
                  <div className="gold-divider" />
                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between"><span className="text-[#8E7A74]">{lang === 'gu' ? 'પેઢી' : 'Generation'}</span><span className="font-semibold">Gen {selectedMember.generation}</span></div>
                    <div className="flex justify-between"><span className="text-[#8E7A74]">{lang === 'gu' ? 'જન્મ તારીખ' : 'DOB'}</span><span className="font-semibold">{selectedMember.dob} ({calcAge(selectedMember.dob)}y)</span></div>
                    <div className="flex justify-between"><span className="text-[#8E7A74]">{lang === 'gu' ? 'બ્લડ ગ્રુપ' : 'Blood Group'}</span><span className="font-bold text-rose-600 inline-flex items-center gap-1"><Droplets className="h-3.5 w-3.5" />{selectedMember.bloodGroup}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-[#8E7A74] shrink-0">{lang === 'gu' ? 'શિક્ષણ' : 'Education'}</span><span className="font-semibold text-right">{pick(lang, selectedMember.educationEn, selectedMember.educationGu) || '—'}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-[#8E7A74] shrink-0">{lang === 'gu' ? 'વ્યવસાય' : 'Occupation'}</span><span className="font-semibold text-right">{pick(lang, selectedMember.occupationEn, selectedMember.occupationGu) || '—'}</span></div>
                    <div className="flex justify-between"><span className="text-[#8E7A74]">{lang === 'gu' ? 'ગામ' : 'Village'}</span><span className="font-semibold inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-maroon-600" />{pick(lang, selectedMember.villageNameEn, selectedMember.villageNameGu)}</span></div>
                  </div>
                  <Link to={`/members/${selectedMember.memberId}`} className="btn-maroon w-full text-sm">
                    {lang === 'gu' ? 'પૂર્ણ પ્રોફાઇલ જુઓ' : 'View Full Profile'}
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
