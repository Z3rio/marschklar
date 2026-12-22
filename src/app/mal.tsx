import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { chooseGoal } from '../store/state';
import { update, useStore } from '../store/store';
import { forGoal, PROGRAMMES } from '../train/programmes';
import { GOALS } from '../train/tests';
import { Button } from '../ui/controls';
import { Icon } from '../ui/Icon';
import { GOAL_PHOTO } from '../ui/places';
import { GUTTER, ToneContext, useTone } from '../ui/theme';
import { Type } from '../ui/Type';

export default function PickGoal() {
  const state = useStore();
  const { top, bottom } = useSafeAreaInsets();
  const { height, width } = useWindowDimensions();
  const c = useTone('natt');
  const [goal, setGoal] = useState(state.goal ?? 'monstring');
  const keeps = state.programme && PROGRAMMES[state.programme].goals.includes(goal);
  const programme = keeps ? PROGRAMMES[state.programme!] : forGoal(goal)[0]!;
  const foot = 196 + Math.max(bottom, 12);
  // The five places fill what is left above the footer, and scroll when they cannot.
  const band = Math.max(112, (height - foot - top - 84) / 5);
  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <StatusBar style="dark" />
      <ScrollView bounces={false} overScrollMode="never" accessibilityRole="radiogroup">
        {Object.values(GOALS).map((g, i) => {
          const on = g.id === goal;
          const { photo, tone } = GOAL_PHOTO[g.id];
          return (
            <ToneContext.Provider key={g.id} value={tone}>
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${g.name}. ${g.about}`}
                onPress={() => setGoal(g.id)}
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
          <Type accessibilityLiveRegion="polite">{keeps ? 'Du fortsätter med' : 'Du börjar med'} <Type variant="value">{programme.name}</Type>, {programme.from}. Du kan byta när du vill.</Type>
          <View style={s.done}>
            <Button
              tall
              label="Klar"
              onPress={() => {
                update((x) => chooseGoal(x, goal));
                router.dismissTo('/idag');
              }}
            />
          </View>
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
