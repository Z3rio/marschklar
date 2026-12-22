import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Sewn } from '../ranks/Insignia';
import { RANKS, RANK_SOURCE, tell } from '../ranks/ranks';
import { Button } from '../ui/controls';
import { IconButton } from '../ui/Screen';
import { SourceNote } from '../ui/SourceNote';
import { GUTTER, ToneContext, useColors } from '../ui/theme';
import { Type } from '../ui/Type';

/** One rank at a time, close up. Swipe sideways to move through them in order. */
export default function RankPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useColors();
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const start = Math.max(0, RANKS.findIndex((r) => r.id === id));
  const [at, setAt] = useState(start);
  const cloth = Math.round(height * 0.55);
  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <StatusBar style="light" />
      <FlatList
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        data={RANKS}
        keyExtractor={(r) => r.id}
        initialScrollIndex={start}
        initialNumToRender={1}
        windowSize={3}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onScroll={(e) => setAt(Math.max(0, Math.min(RANKS.length - 1, Math.round(e.nativeEvent.contentOffset.x / width))))}
        scrollEventThrottle={64}
        renderItem={({ item: r }) => (
          <ScrollView showsVerticalScrollIndicator={false} style={{ width }} bounces={false} overScrollMode="never" contentContainerStyle={{ paddingBottom: 24 }}>
            <Sewn ids={[r.id]} width={width} height={cloth} inset={top + 52} size={290} />
            <View style={s.text}>
              <Type variant="display">{r.name}</Type>
              <Type variant="option" style={s.tell}>{tell(r)}</Type>
              <View style={[s.facts, { borderTopColor: c.line }]}>
                <Type>Förkortas {r.short}</Type>
                <Type>{r.code}</Type>
              </View>
              {r.navy && <Type color="muted" style={s.navy}>I flottan: {r.navy.toLowerCase()}</Type>}
              <SourceNote source={RANK_SOURCE} />
            </View>
          </ScrollView>
        )}
      />
      <ToneContext.Provider value="tyg">
        <View style={[s.bar, { top }]}>
          <IconButton name="back" label="Tillbaka" onPress={() => (router.canGoBack() ? router.back() : router.replace('/lar/grader'))} />
          <Type maxFontSizeMultiplier={1.2} style={s.count}>{at + 1} av {RANKS.length}</Type>
        </View>
      </ToneContext.Provider>
      <View style={[s.foot, { paddingBottom: Math.max(bottom, 12) + 14 }]}>
        <Button tall label="Öva på graderna" onPress={() => router.push({ pathname: '/quiz', params: { deck: 'grader' } })} />
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, height: 52, paddingHorizontal: GUTTER - 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  count: { marginRight: 10 },
  text: { paddingHorizontal: GUTTER, paddingTop: 22 },
  tell: { marginTop: 8 },
  facts: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, marginTop: 18, paddingTop: 14, paddingBottom: 6 },
  navy: { marginBottom: 6 },
  foot: { paddingHorizontal: GUTTER, paddingTop: 8 },
});
