/**
 * PredictScreen — AI Prediction Interface
 * Slider-based input with real-time AI results
 */

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert
} from 'react-native';
import Slider from '@react-native-community/slider';
import { useI18n } from '../hooks/useI18n';
import { COLORS, SPACING } from '../theme';

interface PredictInput {
  funding: number;
  classSize: number;
  teacherQuality: number;
  digitalScore: number;
  infraScore: number;
  isBedouin: boolean;
  povertyIndex: number;
}

function localPredict(input: PredictInput) {
  const { funding, classSize, teacherQuality, digitalScore, infraScore, isBedouin, povertyIndex } = input;
  const dropout = Math.max(2, Math.min(40,
    25 - funding * 0.0008 + classSize * 0.3 - teacherQuality * 0.15 - digitalScore * 0.05
    - infraScore * 0.1 + (isBedouin ? 8 : 0) + povertyIndex * 15
  ));
  const bagrut = Math.max(15, Math.min(92,
    20 + funding * 0.002 - classSize * 0.8 + teacherQuality * 0.4 + digitalScore * 0.2
    + infraScore * 0.15 - (isBedouin ? 18 : 0)
  ));
  return {
    dropout: Math.round(dropout * 10) / 10,
    bagrut: Math.round(bagrut * 10) / 10,
    risk: dropout > 20 ? 'high' : dropout > 10 ? 'medium' : 'low'
  };
}

export default function PredictScreen() {
  const { t, lang } = useI18n();
  const isRTL = lang === 'ar' || lang === 'he';

  const [input, setInput] = useState<PredictInput>({
    funding: 8600,
    classSize: 30,
    teacherQuality: 65,
    digitalScore: 50,
    infraScore: 60,
    isBedouin: true,
    povertyIndex: 0.6
  });

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const runAnalysis = () => {
    setLoading(true);
    setTimeout(() => {
      const res = localPredict(input);
      setResult(res);
      setLoading(false);
    }, 1200);
  };

  const set = (key: keyof PredictInput, val: any) => setInput(prev => ({ ...prev, [key]: val }));

  const riskColors = { high: COLORS.danger, medium: COLORS.warning, low: COLORS.success };
  const riskLabels = {
    high: t('high_risk'), medium: t('medium_risk'), low: t('low_risk')
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: SPACING.md, paddingBottom: 80 }}>
      <Text style={[styles.pageTitle, isRTL && { textAlign: 'right' }]}>
        🤖 {t('ai_analysis')}
      </Text>

      {/* Sector Toggle */}
      <View style={[styles.card, { marginBottom: SPACING.md }]}>
        <Text style={[styles.cardTitle, isRTL && { textAlign: 'right' }]}>
          {isRTL ? 'القطاع' : 'Sector'}
        </Text>
        <View style={[styles.toggleRow, isRTL && { flexDirection: 'row-reverse' }]}>
          <TouchableOpacity
            style={[styles.toggleBtn, input.isBedouin && styles.toggleBtnActive]}
            onPress={() => set('isBedouin', true)}
          >
            <Text style={[styles.toggleBtnText, input.isBedouin && { color: COLORS.primary2 }]}>
              {isRTL ? 'بدوي' : 'Bedouin'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, !input.isBedouin && styles.toggleBtnActive]}
            onPress={() => set('isBedouin', false)}
          >
            <Text style={[styles.toggleBtnText, !input.isBedouin && { color: COLORS.primary2 }]}>
              {isRTL ? 'يهودي/مختلط' : 'Jewish/Mixed'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Sliders */}
      <View style={styles.card}>
        <SliderInput
          label={isRTL ? `التمويل/طالب: ₪${input.funding.toLocaleString()}` : `Funding: ₪${input.funding.toLocaleString()}`}
          value={input.funding} min={5000} max={20000} step={100}
          onChange={v => set('funding', v)} isRTL={isRTL}
        />
        <SliderInput
          label={isRTL ? `حجم الصف: ${input.classSize}` : `Class Size: ${input.classSize}`}
          value={input.classSize} min={15} max={45} step={1}
          onChange={v => set('classSize', v)} isRTL={isRTL}
        />
        <SliderInput
          label={isRTL ? `جودة المعلمين: ${input.teacherQuality}%` : `Teacher Quality: ${input.teacherQuality}%`}
          value={input.teacherQuality} min={0} max={100} step={1}
          onChange={v => set('teacherQuality', v)} isRTL={isRTL}
        />
        <SliderInput
          label={isRTL ? `الموارد الرقمية: ${input.digitalScore}%` : `Digital Score: ${input.digitalScore}%`}
          value={input.digitalScore} min={0} max={100} step={1}
          onChange={v => set('digitalScore', v)} isRTL={isRTL}
        />
        <SliderInput
          label={isRTL ? `البنية التحتية: ${input.infraScore}%` : `Infrastructure: ${input.infraScore}%`}
          value={input.infraScore} min={0} max={100} step={1}
          onChange={v => set('infraScore', v)} isRTL={isRTL}
        />
        <SliderInput
          label={isRTL ? `مؤشر الفقر: ${(input.povertyIndex * 100).toFixed(0)}%` : `Poverty Index: ${(input.povertyIndex * 100).toFixed(0)}%`}
          value={input.povertyIndex} min={0} max={1} step={0.05}
          onChange={v => set('povertyIndex', v)} isRTL={isRTL}
        />
      </View>

      {/* Analyze Button */}
      <TouchableOpacity style={styles.analyzeBtn} onPress={runAnalysis} activeOpacity={0.85}>
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.analyzeBtnText}>🤖 {t('run_analysis')}</Text>
        )}
      </TouchableOpacity>

      {/* Results */}
      {result && (
        <View>
          <View style={styles.resultGrid}>
            <ResultCard
              title={t('predicted_dropout')}
              value={`${result.dropout}%`}
              color={result.dropout > 15 ? COLORS.danger : COLORS.warning}
              isRTL={isRTL}
            />
            <ResultCard
              title={t('predicted_bagrut')}
              value={`${result.bagrut}%`}
              color={result.bagrut >= 50 ? COLORS.success : COLORS.warning}
              isRTL={isRTL}
            />
          </View>

          <View style={[styles.riskCard, { borderColor: riskColors[result.risk as keyof typeof riskColors] + '44' }]}>
            <Text style={[styles.riskLabel, isRTL && { textAlign: 'right' }]}>{t('risk_level')}</Text>
            <View style={[styles.riskBadge, { backgroundColor: riskColors[result.risk as keyof typeof riskColors] + '22' }]}>
              <Text style={[styles.riskText, { color: riskColors[result.risk as keyof typeof riskColors] }]}>
                {riskLabels[result.risk as keyof typeof riskLabels]}
              </Text>
            </View>
          </View>

          <View style={styles.recsCard}>
            <Text style={[styles.recsTitle, isRTL && { textAlign: 'right' }]}>
              📋 {t('recommendations')}
            </Text>
            {getRecommendations(input, result, isRTL).map((r, i) => (
              <View key={i} style={styles.recItem}>
                <Text style={styles.recIcon}>{r.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.recAction, isRTL && { textAlign: 'right' }]}>{r.action}</Text>
                  <Text style={[styles.recImpact, isRTL && { textAlign: 'right' }]}>{r.impact}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function SliderInput({ label, value, min, max, step, onChange, isRTL }: any) {
  return (
    <View style={styles.sliderGroup}>
      <Text style={[styles.sliderLabel, isRTL && { textAlign: 'right' }]}>{label}</Text>
      <Slider
        style={{ width: '100%', height: 36 }}
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={value}
        onValueChange={onChange}
        minimumTrackTintColor={COLORS.primary}
        maximumTrackTintColor={COLORS.border}
        thumbTintColor={COLORS.primary2}
      />
    </View>
  );
}

function ResultCard({ title, value, color, isRTL }: any) {
  return (
    <View style={[styles.resultCard, { borderColor: color + '44' }]}>
      <Text style={[styles.resultTitle, isRTL && { textAlign: 'right' }]}>{title}</Text>
      <Text style={[styles.resultValue, { color }]}>{value}</Text>
    </View>
  );
}

function getRecommendations(input: PredictInput, result: any, isRTL: boolean) {
  const recs = [];
  if (input.funding < 9000) recs.push({ icon: '💰', action: isRTL ? 'زيادة التمويل بـ ₪2,000' : 'Increase funding by ₪2,000', impact: isRTL ? 'تخفيض التسرب 4%' : 'Reduce dropout by 4%' });
  if (input.classSize > 28) recs.push({ icon: '👥', action: isRTL ? 'تخفيض الصف إلى 25 طالب' : 'Reduce class to 25 students', impact: isRTL ? 'تحسين الأداء 12%' : 'Improve performance 12%' });
  if (input.teacherQuality < 70) recs.push({ icon: '📚', action: isRTL ? 'تطوير مهني للمعلمين' : 'Teacher professional development', impact: isRTL ? 'رفع الجودة 15%' : 'Raise quality 15%' });
  if (result.risk === 'high') recs.push({ icon: '🤝', action: isRTL ? 'دعم نفسي اجتماعي فوري' : 'Immediate social support', impact: isRTL ? 'تخفيض التسرب 8%' : 'Reduce dropout 8%' });
  return recs;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  pageTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.md },
  card: { backgroundColor: COLORS.bg3, borderRadius: 16, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.md },
  cardTitle: { fontSize: 14, fontWeight: '700', marginBottom: SPACING.sm, color: COLORS.text },
  toggleRow: { flexDirection: 'row', gap: 10 },
  toggleBtn: { flex: 1, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  toggleBtnActive: { borderColor: COLORS.primary, backgroundColor: 'rgba(99,102,241,0.12)' },
  toggleBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  sliderGroup: { marginBottom: 14 },
  sliderLabel: { fontSize: 13, color: COLORS.text, marginBottom: 4 },
  analyzeBtn: { backgroundColor: COLORS.primary, borderRadius: 14, padding: 16, alignItems: 'center', marginBottom: SPACING.md },
  analyzeBtnText: { color: 'white', fontSize: 16, fontWeight: '800' },
  resultGrid: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.sm },
  resultCard: { flex: 1, backgroundColor: COLORS.bg3, borderRadius: 14, padding: SPACING.md, borderWidth: 1, alignItems: 'center' },
  resultTitle: { fontSize: 12, color: COLORS.muted, marginBottom: 8 },
  resultValue: { fontSize: 28, fontWeight: '900' },
  riskCard: { backgroundColor: COLORS.bg3, borderRadius: 14, padding: SPACING.md, borderWidth: 1, marginBottom: SPACING.sm, alignItems: 'center' },
  riskLabel: { fontSize: 13, color: COLORS.muted, marginBottom: 8 },
  riskBadge: { paddingVertical: 8, paddingHorizontal: 24, borderRadius: 20 },
  riskText: { fontSize: 16, fontWeight: '800' },
  recsCard: { backgroundColor: COLORS.bg3, borderRadius: 14, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border },
  recsTitle: { fontSize: 14, fontWeight: '700', marginBottom: SPACING.sm, color: COLORS.text },
  recItem: { flexDirection: 'row', gap: 10, padding: 10, backgroundColor: COLORS.bg, borderRadius: 10, marginBottom: 8, alignItems: 'flex-start' },
  recIcon: { fontSize: 20 },
  recAction: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 3 },
  recImpact: { fontSize: 12, color: COLORS.success },
});
