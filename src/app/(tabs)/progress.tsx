import { useState } from 'react';
import { View } from 'react-native';

import { Bar, Button, Card, Row, Screen, T } from '@/components/ui';
import { addDays, dayKey, streak } from '@/lib/leitner';
import { useStore, type Skill } from '@/store';
import { useTheme } from '@/theme';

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
      <T size={26} bold>İlerleme</T>
      <Row>
        {[['Seri', `${days} gün`], ['XP', String(total)], ['Süre', `${minutes} dk`]].map(([k, v]) => (
          <Card key={k} style={{ flex: 1 }}><T muted size={13}>{k}</T><T size={20} bold>{v}</T></Card>
        ))}
      </Row>

      <Card>
        <T bold>Son 7 gün (XP)</T>
        {table ? (
          week.map((d) => <Row key={d.key} style={{ justifyContent: 'space-between' }}><T>{d.key}</T><T>{d.xp}</T></Row>)
        ) : (
          <Row style={{ alignItems: 'flex-end', height: 140, gap: 6 }}>
            {week.map((d) => (
              <View key={d.key} accessibilityLabel={`${d.key}: ${d.xp} XP`} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <T size={11} muted>{d.xp || ''}</T>
                <View style={{ width: '100%', height: Math.max(2, (d.xp / max) * 90), backgroundColor: t.accent, borderTopLeftRadius: 4, borderTopRightRadius: 4 }} />
                <T size={11} muted>{d.label}</T>
              </View>
            ))}
          </Row>
        )}
        <Button kind="ghost" title={table ? 'Grafik göster' : 'Tablo göster'} onPress={() => setTable(!table)} />
      </Card>

      <Card>
        <T bold>Beceriler</T>
        {(Object.keys(SKILLS) as Skill[]).map((s) => (
          <View key={s} style={{ gap: 4 }}>
            <Row style={{ justifyContent: 'space-between' }}><T size={14}>{SKILLS[s]}</T><T size={14} muted>{xp[s]} XP</T></Row>
            <Bar value={total ? xp[s] / total : 0} />
          </View>
        ))}
      </Card>

      <Card>
        <T bold>Kilometre taşları</T>
        {milestones.map((m) => <T key={m.label} muted={!m.ok}>{m.ok ? '🏅' : '○'} {m.label}</T>)}
      </Card>

      <T size={20} bold>Geri bildirim merkezi</T>
      {corrections.length === 0 && <T muted>Sohbette yaptığın hatalar ve doğruları burada birikir.</T>}
      {corrections.slice(0, 30).map((c, i) => (
        <Card key={i}>
          <T>{c.wrong} → <T bold>{c.right}</T></T>
          <T muted size={13}>{c.why} · {c.day}</T>
        </Card>
      ))}
    </Screen>
  );
}
