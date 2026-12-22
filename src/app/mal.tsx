import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { update, useStore } from '../store/store';
import type { Days } from '../train/programme';
import { GOALS, type GoalId } from '../train/tests';
import { Button, Choice } from '../ui/controls';
import { Icon } from '../ui/Icon';
import { GUTTER, ToneContext, useTone, type Tone } from '../ui/theme';
import { Type } from '../ui/Type';

const DAYS = [3, 4, 5].map((n) => ({ id: String(n), label: `${n} pass` }));
const PLACES: Record<GoalId, { photo: number; tone: Tone }> = {
  monstring: { photo: require('../../assets/images/foton/mal-monstring.webp'), tone: 'is' },
  jagare: { photo: require('../../assets/images/foton/mal-jagare.webp'), tone: 'natt' },
  amfibie: { photo: require('../../assets/images/foton/mal-amfibie.webp'), tone: 'natt' },
  rojdyk: { photo: require('../../assets/images/foton/mal-rojdyk.webp'), tone: 'natt' },
};

export default function PickGoal() {
  const state = useStore();
  const { top, bottom } = useSafeAreaInsets();
  const { height, width } = useWindowDimensions();
  const c = useTone('natt');
  const goal = state.goal ?? 'monstring';
  const foot = 200 + Math.max(bottom, 12);
  // The four places fill what is left above the footer, and scroll when they cannot.
  const band = Math.max(124, (height - foot - top - 84) / 4);
  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <StatusBar style="dark" />
      <ScrollView bounces={false} overScrollMode="never" accessibilityRole="radiogroup">
        {Object.values(GOALS).map((g, i) => {
          const on = g.id === goal;
          const { photo, tone } = PLACES[g.id];
          return (
            <ToneContext.Provider key={g.id} value={tone}>
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${g.name}. ${g.about}`}
                onPress={() => update((x) => ({ ...x, goal: g.id }))}
                style={{ height: i ? band : band + top + 84, width, justifyContent: 'flex-end' }}
              >
                <Image source={photo} style={s.photo} resizeMode="cover" fadeDuration={0} />
                {i === 0 && <Type variant="display" style={[s.title, { top: top + 18 }]}>Vart är du på väg?</Type>}
                <View style={s.text}>
                  <View style={s.fill}>
                    <Type variant="title" style={s.name}>{g.name}</Type>
                    <Type>{g.about}</Type>
                  </View>
                  {on && <Icon name="done" size={34} />}
                </View>
              </Pressable>
            </ToneContext.Provider>
          );
        })}
      </ScrollView>
      <ToneContext.Provider value="natt">
        <View style={[s.foot, { minHeight: foot, paddingBottom: Math.max(bottom, 12) + 14 }]}>
          <Type>Hur ofta vill du träna i veckan?</Type>
          <Choice label="Pass i veckan" options={DAYS} value={String(state.days)} onChange={(d) => update((x) => ({ ...x, days: Number(d) as Days }))} />
          <View style={s.done}><Button tall label="Klar" onPress={() => (router.canGoBack() ? router.back() : router.replace('/trana'))} /></View>
        </View>
      </ToneContext.Provider>
    </View>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  photo: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  title: { position: 'absolute', left: GUTTER, right: GUTTER },
  text: { paddingHorizontal: GUTTER, paddingBottom: 14, flexDirection: 'row', alignItems: 'flex-end' },
  name: { fontSize: 25, lineHeight: 31 },
  foot: { paddingHorizontal: GUTTER, paddingTop: 18 },
  done: { marginTop: 18 },
});
