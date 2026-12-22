import { router } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { DECKS, mastered, type DeckId } from '../../../quiz/quiz';
import { Sewn } from '../../../ranks/Insignia';
import { useStore } from '../../../store/store';
import { Entry } from '../../../ui/Entry';
import { FigureView } from '../../../ui/FigureView';
import { MorseSign } from '../../../ui/MorseSign';
import { TabPage } from '../../../ui/TabPage';
import { GUTTER, ToneContext } from '../../../ui/theme';
import { Type } from '../../../ui/Type';

export default function Learn() {
  const { known } = useStore();
  const { width } = useWindowDimensions();
  const progress = (id: DeckId) => `${mastered(id, known)} av ${DECKS[id].keys.length} sitter`;
  return (
    <TabPage title="Lär dig">
      <Pressable accessibilityRole="button" accessibilityLabel={`Grader. ${progress('grader')}`} onPress={() => router.push('/lar/grader')} style={({ pressed }) => pressed && { opacity: 0.85 }}>
        <Sewn ids={['krp', 'lt', 'ovlt']} width={width} height={290} size={132} />
        <ToneContext.Provider value="tyg">
          <View style={s.over}>
            <Type variant="title">Grader</Type>
            <Type>{progress('grader')}</Type>
          </View>
        </ToneContext.Provider>
      </Pressable>
      <Entry title="Svenska alfabetet" text={`Adam, Bertil, Caesar. ${progress('sv')}`} href="/lar/sv"><Type variant="title">Å</Type></Entry>
      <Entry title="Natos alfabet" text={`Alfa, Bravo, Charlie. ${progress('nato')}`} href="/lar/nato"><Type variant="title">N</Type></Entry>
      <Entry title="Morse" text={`Se och lyssna. ${progress('morse')}`} href="/lar/morse"><MorseSign code="--.-" size={8} /></Entry>
      <Entry title="Logik" text="Talserier och figurer, nya varje gång" href="/lar/logik"><FigureView size={52} figure={{ sides: 4, turn: 30, dots: 2, filled: false }} /></Entry>
    </TabPage>
  );
}
const s = StyleSheet.create({ over: { position: 'absolute', left: GUTTER, bottom: 16 } });
