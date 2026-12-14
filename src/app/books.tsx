import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Bouncy, Row, Screen, T } from '@/components/ui';
import { BOOKS, BOOK_BANDS } from '@/data/books';
import { useStore } from '@/store';
import { FONT, pop, rainbow, useTheme } from '@/theme';

export default function BooksScreen() {
  const t = useTheme();
  const bookPages = useStore((s) => s.bookPages);
  const level = useStore((s) => s.level);
  const band = BOOK_BANDS[level];
  const shelves = [...band, ...(['Kolay', 'Orta', 'Zor'] as const).filter((x) => !band.includes(x))];
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const list = BOOKS.filter((b) => `${b.title} ${b.author}`.toLowerCase().includes(q));

  return (
    <Screen>
      <TextInput accessibilityLabel="Kitap ara" value={query} onChangeText={setQuery} placeholder="Kitap ya da yazar ara…" placeholderTextColor={t.muted}
        style={{ borderWidth: 2, borderColor: t.line, borderRadius: 18, padding: 14, color: t.ink, backgroundColor: t.card, fontFamily: FONT.body }} />
      {shelves.flatMap((shelf) => {
        const books = list.filter((b) => b.level === shelf);
        if (!books.length) return [];
        return [
          <T key={shelf} size={22} bold color={rainbow(['Kolay', 'Orta', 'Zor'].indexOf(shelf))}>{shelf} ({books.length}){band.includes(shelf) ? ` · sana uygun ${level}` : ''}</T>,
          <Row key={`${shelf}-shelf`} wrap style={{ gap: 12, alignItems: 'stretch' }}>
            {books.map((b) => (
              <View key={b.id} style={{ width: '47%', flexGrow: 1, maxWidth: '50%' }}>
                <Bouncy label={b.title} onPress={() => router.push({ pathname: '/book/[id]', params: { id: String(b.id) } })}>
                  {/* Kitap kapağı: solda cilt sırtı */}
                  <LinearGradient colors={pop(b.id)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                    style={{ height: 190, borderRadius: 16, borderTopLeftRadius: 6, borderBottomLeftRadius: 6, padding: 14, paddingLeft: 22, justifyContent: 'space-between' }}>
                    <View style={{ position: 'absolute', left: 8, top: 0, bottom: 0, width: 3, backgroundColor: 'rgba(255,255,255,0.45)' }} />
                    <T size={20} bold color="#FFFFFF">{b.title}</T>
                    <View>
                      <T size={12} bold color="#FFE29A">{b.author}</T>
                      {b.id in bookPages && <T size={12} bold color="#FFFFFF">▶ {bookPages[b.id] + 1}. sayfa</T>}
                    </View>
                  </LinearGradient>
                </Bouncy>
              </View>
            ))}
          </Row>,
        ];
      })}
      <T muted size={13}>Metinler telif süresi dolmuş eserlerdir (Project Gutenberg).</T>
    </Screen>
  );
}
