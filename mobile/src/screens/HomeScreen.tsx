/**
 * HomeScreen — Main Dashboard
 * Meta-like simple UX with key education metrics
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Dimensions, RefreshControl, StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '../hooks/useI18n';
import { COLORS, FONTS, SPACING } from '../theme';

const { width } = Dimensions.get('window');

// Mock data — replace with API calls
const OVERVIEW = {
  bedouin: { dropout: 17.8, bagrut: 41.2, funding: 8600, score: 55 },
  jewish:  { dropout: 6.2,  bagrut: 76.8, funding: 14900, score: 85 },
  totalStudents: 45000,
  trend: { dropout: -2.2, bagrut: +1.4 }
};

export default function HomeScreen({ navigation }: any) {
  const { t, lang } = useI18n();
  const [refreshing, setRefreshing] = useState(false);
  const isRTL = lang === 'ar' || lang === 'he';

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      {/* Header */}
      <LinearGradient
        colors={['#1a1d2e', '#0a0c12']}
        style={styles.header}
      >
        <View style={[styles.headerContent, isRTL && styles.rtl]}>
          <View>
            <Text style={styles.headerTitle}>{t('welcome')}</Text>
            <Text style={styles.headerSub}>{t('subtitle')}</Text>
          </View>
          <TouchableOpacity style={styles.notifBtn} onPress={() => navigation.navigate('Notifications')}>
            <Ionicons name="notifications-outline" size={24} color={COLORS.text} />
            <View style={styles.notifDot} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {/* Gap Alert Card */}
        <View style={styles.alertCard}>
          <Text style={styles.alertIcon}>⚠️</Text>
          <View style={styles.alertContent}>
            <Text style={[styles.alertTitle, isRTL && styles.rtlText]}>{t('gap_title')}</Text>
            <Text style={[styles.alertDesc, isRTL && styles.rtlText]}>
              ₪6,300 {isRTL ? 'فجوة التمويل لكل طالب' : 'funding gap per student'}
            </Text>
          </View>
        </View>

        {/* Comparison Cards */}
        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>{t('gap_title')}</Text>
        <View style={styles.compareRow}>
          <CompareCard
            title={t('bedouin_sector')}
            dropout={OVERVIEW.bedouin.dropout}
            bagrut={OVERVIEW.bedouin.bagrut}
            funding={OVERVIEW.bedouin.funding}
            color={COLORS.warning}
            t={t}
            isRTL={isRTL}
          />
          <CompareCard
            title={t('jewish_sector')}
            dropout={OVERVIEW.jewish.dropout}
            bagrut={OVERVIEW.jewish.bagrut}
            funding={OVERVIEW.jewish.funding}
            color={COLORS.primary}
            t={t}
            isRTL={isRTL}
          />
        </View>

        {/* Quick Stats */}
        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
          {isRTL ? 'إحصاءات سريعة' : 'Quick Stats'}
        </Text>
        <View style={styles.statsRow}>
          <StatCard icon="👥" value="45K+" label={isRTL ? 'طالب بدوي' : 'Bedouin Students'} color={COLORS.info} />
          <StatCard icon="🏫" value="10+" label={isRTL ? 'مدرسة' : 'Schools'} color={COLORS.success} />
          <StatCard icon="📉" value="17.8%" label={t('dropout_rate')} color={COLORS.danger} />
        </View>

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
          {isRTL ? 'إجراءات سريعة' : 'Quick Actions'}
        </Text>
        <View style={styles.actionsGrid}>
          <QuickAction icon="🤖" label={isRTL ? 'تحليل AI' : 'AI Analysis'} onPress={() => navigation.navigate('Predict')} />
          <QuickAction icon="🏫" label={isRTL ? 'المدارس' : 'Schools'} onPress={() => navigation.navigate('Schools')} />
          <QuickAction icon="📊" label={isRTL ? 'التقارير' : 'Reports'} onPress={() => navigation.navigate('Reports')} />
          <QuickAction icon="🔍" label={isRTL ? 'اختيار مدرسة' : 'Find School'} onPress={() => navigation.navigate('Recommender')} />
        </View>

        {/* Trend */}
        <View style={styles.trendCard}>
          <Text style={[styles.trendTitle, isRTL && styles.rtlText]}>
            {isRTL ? '📈 اتجاه 2023' : '📈 2023 Trend'}
          </Text>
          <View style={styles.trendRow}>
            <TrendItem
              label={t('dropout_rate')}
              value={`${OVERVIEW.trend.dropout}%`}
              positive={OVERVIEW.trend.dropout < 0}
            />
            <TrendItem
              label={t('bagrut_rate')}
              value={`+${OVERVIEW.trend.bagrut}%`}
              positive={OVERVIEW.trend.bagrut > 0}
            />
          </View>
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>
    </View>
  );
}

// ===== Sub Components =====

function CompareCard({ title, dropout, bagrut, funding, color, t, isRTL }: any) {
  return (
    <View style={[styles.compareCard, { borderColor: color + '44' }]}>
      <View style={[styles.compareHeader, { backgroundColor: color + '22' }]}>
        <Text style={[styles.compareTitle, { color }, isRTL && styles.rtlText]}>{title}</Text>
      </View>
      <View style={styles.compareBody}>
        <MetricRow label={t('dropout_rate')} value={`${dropout}%`} valueColor={COLORS.danger} isRTL={isRTL} />
        <MetricRow label={t('bagrut_rate')} value={`${bagrut}%`} valueColor={COLORS.success} isRTL={isRTL} />
        <MetricRow label={t('funding_per_student')} value={`₪${(funding/1000).toFixed(1)}k`} valueColor={color} isRTL={isRTL} />
      </View>
    </View>
  );
}

function MetricRow({ label, value, valueColor, isRTL }: any) {
  return (
    <View style={[styles.metricRow, isRTL && styles.rtl]}>
      <Text style={[styles.metricLabel, isRTL && styles.rtlText]}>{label}</Text>
      <Text style={[styles.metricValue, { color: valueColor }]}>{value}</Text>
    </View>
  );
}

function StatCard({ icon, value, label, color }: any) {
  return (
    <View style={[styles.statCard, { borderColor: color + '33' }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function QuickAction({ icon, label, onPress }: any) {
  return (
    <TouchableOpacity style={styles.actionBtn} onPress={onPress} activeOpacity={0.7}>
      <Text style={styles.actionIcon}>{icon}</Text>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function TrendItem({ label, value, positive }: any) {
  return (
    <View style={styles.trendItem}>
      <Text style={styles.trendLabel}>{label}</Text>
      <Text style={[styles.trendValue, { color: positive ? COLORS.success : COLORS.danger }]}>
        {value}
      </Text>
    </View>
  );
}

// ===== Styles =====
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { paddingTop: 50, paddingBottom: 20, paddingHorizontal: SPACING.md },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  headerSub: { fontSize: 13, color: COLORS.muted, marginTop: 2 },
  notifBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.bg3, alignItems: 'center', justifyContent: 'center' },
  notifDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.danger },
  scroll: { flex: 1, padding: SPACING.md },
  alertCard: { flexDirection: 'row', backgroundColor: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.25)', borderWidth: 1, borderRadius: 12, padding: SPACING.sm, marginBottom: SPACING.md, alignItems: 'center', gap: 10 },
  alertIcon: { fontSize: 24 },
  alertContent: { flex: 1 },
  alertTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  alertDesc: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.sm, marginTop: SPACING.md },
  compareRow: { flexDirection: 'row', gap: SPACING.sm },
  compareCard: { flex: 1, borderRadius: 12, borderWidth: 1, overflow: 'hidden', backgroundColor: COLORS.bg3 },
  compareHeader: { padding: 10 },
  compareTitle: { fontSize: 13, fontWeight: '700' },
  compareBody: { padding: 12 },
  metricRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  metricLabel: { fontSize: 11, color: COLORS.muted },
  metricValue: { fontSize: 12, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: SPACING.sm },
  statCard: { flex: 1, backgroundColor: COLORS.bg3, borderRadius: 12, borderWidth: 1, padding: 14, alignItems: 'center' },
  statIcon: { fontSize: 22, marginBottom: 6 },
  statValue: { fontSize: 16, fontWeight: '800' },
  statLabel: { fontSize: 10, color: COLORS.muted, textAlign: 'center', marginTop: 3 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  actionBtn: { width: (width - SPACING.md * 2 - SPACING.sm) / 2 - SPACING.sm / 2, backgroundColor: COLORS.bg3, borderRadius: 12, padding: 18, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  actionIcon: { fontSize: 28, marginBottom: 8 },
  actionLabel: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  trendCard: { backgroundColor: COLORS.bg3, borderRadius: 12, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border, marginTop: SPACING.md },
  trendTitle: { fontSize: 14, fontWeight: '700', marginBottom: SPACING.sm },
  trendRow: { flexDirection: 'row', gap: SPACING.md },
  trendItem: { flex: 1, alignItems: 'center' },
  trendLabel: { fontSize: 11, color: COLORS.muted, marginBottom: 4 },
  trendValue: { fontSize: 20, fontWeight: '800' },
  rtl: { flexDirection: 'row-reverse' },
  rtlText: { textAlign: 'right' },
});
