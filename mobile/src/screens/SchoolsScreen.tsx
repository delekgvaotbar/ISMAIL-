/**
 * SchoolsScreen — Browse and filter schools
 * Meta-like card feed with search
 */

import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, ScrollView, StatusBar
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../hooks/useI18n';
import { COLORS, SPACING } from '../theme';

const SCHOOLS_DATA = [
  { id: 'S001', name: 'مدرسة النقب الأساسية', nameEn: 'Negev Primary School', region: 'رهط', sector: 'بدوي', level: 'ابتدائي', score: 52, dropout: 18.3, bagrut: 0, funding: 8200, students: 420 },
  { id: 'S002', name: 'مدرسة هرة الثانوية', nameEn: 'Hura Secondary School', region: 'هرة', sector: 'بدوي', level: 'ثانوي', score: 56, dropout: 22.1, bagrut: 38.2, funding: 9100, students: 680 },
  { id: 'S003', name: 'مدرسة تل شبع المتوسطة', nameEn: 'Tel Sheva Middle', region: 'تل شبع', sector: 'بدوي', level: 'متوسط', score: 55, dropout: 15.6, bagrut: 0, funding: 8500, students: 510 },
  { id: 'S004', name: 'مدرسة لقية الإعدادية', nameEn: 'Lakia School', region: 'لقية', sector: 'بدوي', level: 'متوسط', score: 63, dropout: 12.8, bagrut: 0, funding: 8800, students: 390 },
  { id: 'S005', name: 'مدرسة شقيب السلام', nameEn: 'Segev Shalom School', region: 'شقيب السلام', sector: 'بدوي', level: 'ثانوي', score: 67, dropout: 16.4, bagrut: 45.8, funding: 9500, students: 750 },
  { id: 'S006', name: 'مدرسة عراد الوطنية', nameEn: 'Arad National School', region: 'عراد', sector: 'مختلط', level: 'ثانوي', score: 84, dropout: 8.2, bagrut: 72.3, funding: 13200, students: 920 },
  { id: 'S007', name: 'مدرسة بئر السبع', nameEn: 'Beer Sheva School', region: 'بئر السبع', sector: 'يهودي', level: 'ثانوي', score: 91, dropout: 5.8, bagrut: 79.5, funding: 15800, students: 1100 },
  { id: 'S009', name: 'مدرسة عومر المتميزة', nameEn: 'Omer Excellence School', region: 'عومر', sector: 'يهودي', level: 'ثانوي', score: 95, dropout: 2.1, bagrut: 88.2, funding: 18500, students: 850 },
  { id: 'S010', name: 'مدرسة أبو طلول', nameEn: 'Abu Tlul School', region: 'أبو طلول', sector: 'بدوي', level: 'ابتدائي', score: 42, dropout: 21.5, bagrut: 0, funding: 7800, students: 290 }
];

const SECTORS = ['all', 'بدوي', 'يهودي', 'مختلط'];
const LEVELS = ['all', 'ابتدائي', 'متوسط', 'ثانوي'];

export default function SchoolsScreen({ navigation }: any) {
  const { t, lang } = useI18n();
  const isRTL = lang === 'ar' || lang === 'he';
  const [search, setSearch] = useState('');
  const [activeSector, setActiveSector] = useState('all');
  const [activeLevel, setActiveLevel] = useState('all');

  const filtered = useMemo(() => {
    return SCHOOLS_DATA.filter(s => {
      const matchSearch = !search || s.name.includes(search) || s.region.includes(search) || s.nameEn.toLowerCase().includes(search.toLowerCase());
      const matchSector = activeSector === 'all' || s.sector === activeSector;
      const matchLevel = activeLevel === 'all' || s.level === activeLevel;
      return matchSearch && matchSector && matchLevel;
    }).sort((a, b) => b.score - a.score);
  }, [search, activeSector, activeLevel]);

  const renderSchool = ({ item, index }: any) => (
    <TouchableOpacity
      style={styles.schoolCard}
      activeOpacity={0.8}
      onPress={() => navigation.navigate('SchoolDetail', { school: item })}
    >
      <View style={[styles.cardHeader, isRTL && { flexDirection: 'row-reverse' }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.schoolName, isRTL && { textAlign: 'right' }]}>{item.name}</Text>
          <Text style={[styles.schoolMeta, isRTL && { textAlign: 'right' }]}>
            📍 {item.region} · {item.sector} · {item.level}
          </Text>
        </View>
        <ScoreBadge score={item.score} />
      </View>

      <View style={styles.statsRow}>
        <MiniStat label={t('dropout_rate')} value={`${item.dropout}%`} color={COLORS.danger} />
        <MiniStat label={t('bagrut_rate')} value={item.bagrut > 0 ? `${item.bagrut}%` : 'N/A'} color={COLORS.success} />
        <MiniStat label={t('funding_per_student')} value={`₪${(item.funding/1000).toFixed(1)}k`} color={COLORS.info} />
        <MiniStat label={t('students')} value={item.students.toString()} color={COLORS.muted} />
      </View>

      <View style={styles.rankBadge}>
        <Text style={styles.rankText}>#{index + 1}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color={COLORS.muted} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, isRTL && { textAlign: 'right' }]}
          placeholder={t('search_school')}
          placeholderTextColor={COLORS.muted}
          value={search}
          onChangeText={setSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.muted} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Filter Pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
        {SECTORS.map(s => (
          <FilterPill key={s} label={s === 'all' ? (isRTL ? 'الكل' : 'All') : s} active={activeSector === s} onPress={() => setActiveSector(s)} />
        ))}
        <View style={{ width: 1, backgroundColor: COLORS.border, marginHorizontal: 8 }} />
        {LEVELS.map(l => (
          <FilterPill key={l} label={l === 'all' ? (isRTL ? 'كل المراحل' : 'All Levels') : l} active={activeLevel === l} onPress={() => setActiveLevel(l)} />
        ))}
      </ScrollView>

      <Text style={[styles.resultCount, isRTL && { textAlign: 'right' }]}>
        {filtered.length} {isRTL ? 'مدرسة' : 'schools'}
      </Text>

      <FlatList
        data={filtered}
        renderItem={renderSchool}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: SPACING.md, paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 70 ? COLORS.success : score >= 50 ? COLORS.warning : COLORS.danger;
  return (
    <View style={[styles.scoreBadge, { borderColor: color + '66', backgroundColor: color + '22' }]}>
      <Text style={[styles.scoreText, { color }]}>{score}</Text>
    </View>
  );
}

function MiniStat({ label, value, color }: any) {
  return (
    <View style={styles.miniStat}>
      <Text style={[styles.miniVal, { color }]}>{value}</Text>
      <Text style={styles.miniLabel}>{label}</Text>
    </View>
  );
}

function FilterPill({ label, active, onPress }: any) {
  return (
    <TouchableOpacity
      style={[styles.filterPill, active && styles.filterPillActive]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.filterPillText, active && { color: COLORS.primary2 }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bg3, margin: SPACING.md, marginBottom: SPACING.sm, borderRadius: 12, paddingHorizontal: SPACING.sm, borderWidth: 1, borderColor: COLORS.border },
  searchIcon: { marginLeft: 4, marginRight: 8 },
  searchInput: { flex: 1, height: 44, color: COLORS.text, fontSize: 14 },
  filters: { paddingHorizontal: SPACING.md, marginBottom: SPACING.sm },
  filterPill: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, marginLeft: 8, backgroundColor: COLORS.bg3 },
  filterPillActive: { borderColor: COLORS.primary, backgroundColor: 'rgba(99,102,241,0.12)' },
  filterPillText: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
  resultCount: { fontSize: 12, color: COLORS.muted, paddingHorizontal: SPACING.md, marginBottom: 8 },
  schoolCard: { backgroundColor: COLORS.bg3, borderRadius: 16, padding: SPACING.md, marginBottom: SPACING.sm, borderWidth: 1, borderColor: COLORS.border, position: 'relative' },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 },
  schoolName: { fontSize: 15, fontWeight: '700', color: COLORS.text, flex: 1 },
  schoolMeta: { fontSize: 12, color: COLORS.muted, marginTop: 3 },
  scoreBadge: { width: 48, height: 48, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginRight: 4 },
  scoreText: { fontSize: 18, fontWeight: '900' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  miniStat: { alignItems: 'center', flex: 1 },
  miniVal: { fontSize: 13, fontWeight: '700' },
  miniLabel: { fontSize: 10, color: COLORS.muted, marginTop: 2, textAlign: 'center' },
  rankBadge: { position: 'absolute', top: 10, left: 10, backgroundColor: COLORS.bg, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  rankText: { fontSize: 11, color: COLORS.muted, fontWeight: '700' },
});
