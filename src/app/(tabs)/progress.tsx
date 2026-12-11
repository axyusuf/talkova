import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { View } from 'react-native';

import { Header } from '@/components/Header';
import { Planet } from '@/components/Planet';
import { Bar, Button, Card, Row, Screen, Surface, T } from '@/components/ui';
import { addDays, dayKey, streak } from '@/lib/leitner';
import { useStore, type Skill } from '@/store';
import { BRAND, pop, useTheme } from '@/theme';

const SKILLS: Record<Skill, string> = { speaking: 'Konuşma', grammar: 'Gramer', vocab: 'Kelime', pronunciation: 'Telaffuz', reading: 'Okuma' };

export default function ProgressScreen() {
  const t = useTheme();
  const { daily, xp, done, cards, corrections } = useStore();
  const [table, setTable] = useState(false);
  const week = Array.from({ length: 7 }, (_, i) => {
    const key = addDays(dayKey(), i - 6);
    return { key, label: key.slice(8), xp: daily[key]?.xp ?? 0 };
  });
  const max = Math.max(10, ...week.map((d) => d.xp));
  const total = Object.values(xp).reduce((a, b) => a + b, 0);
  const minutes = Math.round(Object.values(daily).reduce((a, d) => a + d.seconds, 0) / 60);
  const days = streak(Object.keys(daily));
  const milestones = [
    { label: 'İlk ders', ok: Object.keys(done).length >= 1 },
    { label: '3 günlük seri', ok: days >= 3 },
    { label: '100 XP', ok: total >= 100 },
    { label: '50 kelime', ok: cards.length >= 50 },
    { label: '60 dakika', ok: minutes >= 60 },
  ];

  return (
    <Screen top>
      <Header title="İlerleme" subtitle={days > 0 ? `${days} gündür aralıksız. Devam!` : 'İlk adımı bugün at.'} right={<Planet letter={String(days)} color={0} size={48} ring />} />
      <Row style={{ alignItems: 'stretch', gap: 10 }}>
        {[['Seri', `${days} gün`], ['XP', String(total)], ['Süre', `${minutes} dk`]].map(([k, v], i) => (
          <LinearGradient key={k} colors={pop(i + 1)} style={{ flex: 1, borderRadius: 10, padding: 14 }}>
            <T size={13} color="#FFFFFF">{k}</T>
            <T size={22} bold color="#FFFFFF">{v}</T>
          </LinearGradient>
        ))}
      </Row>

      <Card>
        <T size={18} bold>Son 7 gün</T>
        {table ? (
          week.map((d) => <Row key={d.key} style={{ justifyContent: 'space-between' }}><T>{d.key}</T><T>{d.xp} XP</T></Row>)
        ) : (
          <Row style={{ alignItems: 'flex-end', height: 150, gap: 8 }}>
            {week.map((d) => (
              <View key={d.key} accessible accessibilityLabel={`${d.key}: ${d.xp} XP`} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <T size={11} muted>{d.xp || ''}</T>
                <LinearGradient colors={d.xp ? BRAND : [t.line, t.line]} style={{ width: '100%', height: Math.max(8, (d.xp / max) * 96), borderRadius: 8 }} />
                <T size={11} muted>{d.label}</T>
              </View>
            ))}
          </Row>
        )}
        <Button kind="ghost" title={table ? 'Grafik göster' : 'Tablo göster'} onPress={() => setTable(!table)} />
      </Card>

      <Card style={{ gap: 12 }}>
        <T size={18} bold>Beceriler</T>
        {(Object.keys(SKILLS) as Skill[]).map((s, i) => (
          <View key={s} style={{ gap: 5 }}>
            <Row style={{ justifyContent: 'space-between' }}><T size={14} bold>{SKILLS[s]}</T><T size={14} muted>{xp[s]} XP</T></Row>
            <Bar value={total ? xp[s] / total : 0} colors={pop(i)} />
          </View>
        ))}
      </Card>

      <T size={20} bold>Rozetler</T>
      <Row wrap style={{ gap: 10 }}>
        {milestones.map((m, i) => (
          <View key={m.label} accessible accessibilityLabel={`${m.label}: ${m.ok ? 'kazanıldı' : 'kilitli'}`}
            style={{ flexGrow: 1, flexBasis: '28%', alignItems: 'center', gap: 6, padding: 12, borderRadius: 10, backgroundColor: t.card, opacity: m.ok ? 1 : 0.55 }}>
            <LinearGradient colors={m.ok ? pop(i) : [t.muted, t.muted]} style={{ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' }}>
              <T size={24} bold color="#FFFFFF">{m.ok ? '✓' : '·'}</T>
            </LinearGradient>
            <Surface><T size={13} center>{m.label}</T></Surface>
          </View>
        ))}
      </Row>

      <T size={20} bold>Yanlışlarından öğren</T>
      {corrections.length === 0 && <T muted>Sohbette yaptığın hatalar ve doğruları burada birikir.</T>}
      {corrections.slice(0, 30).map((c, i) => (
        <Card key={i}>
          <T color={t.bad} style={{ textDecorationLine: 'line-through' }}>{c.wrong}</T>
          <T bold color={t.good}>{c.right}</T>
          <T muted size={13}>{c.why} · {c.day}</T>
        </Card>
      ))}
    </Screen>
  );
}
