import { StyleSheet, View } from 'react-native';
import { DECKS, mastered, type DeckId } from '../../../quiz/quiz';
import { Insignia } from '../../../ranks/Insignia';
import { useStore } from '../../../store/store';
import { FigureView } from '../../../ui/FigureView';
import { MorseSign } from '../../../ui/MorseSign';
import { TabPage } from '../../../ui/TabPage';
import { Tile, Tiles } from '../../../ui/Tile';
import { Type } from '../../../ui/Type';

export default function Learn() {
  const { known } = useStore();
  const progress = (id: DeckId) => `${mastered(id, known)} av ${DECKS[id].keys.length} sitter`;
  return (
    <TabPage title="Lär">
      <Tiles>
        <Tile tone="aker" title="Grader" text={progress('grader')} href="/lar/grader" height={256}>
          <View style={s.slides}>
            {['vkrp', 'ofj', 'kn', 'ovlt'].map((id) => <Insignia key={id} id={id} width={68} />)}
          </View>
        </Tile>
        <Tile half tone="sjo" title="Svenska alfabetet" text={progress('sv')} href="/lar/sv" height={250}>
          <Type variant="giant" style={s.letter}>Å</Type>
        </Tile>
        <Tile half tone="papper" title="Natos alfabet" text={progress('nato')} href="/lar/nato" height={250}>
          <Type variant="giant" color="mark" style={s.letter}>N</Type>
        </Tile>
        <Tile tone="natt" title="Morse" text={progress('morse')} href="/lar/morse" height={176}>
          <View style={s.signs}><MorseSign code="--.-" size={26} color="#ffc448" /></View>
        </Tile>
        <Tile tone="skog" title="Logik" text="Talserier och figurer, nya varje gång" href="/lar/logik" height={196}>
          <View style={s.figures}>
            {[0, 1, 2].map((i) => <FigureView key={i} size={88} figure={{ sides: 4, turn: i * 30, dots: i + 1, filled: i === 1 }} />)}
          </View>
        </Tile>
      </Tiles>
    </TabPage>
  );
}
const s = StyleSheet.create({
  slides: { position: 'absolute', right: 20, top: 0, flexDirection: 'row', gap: 10 },
  letter: { position: 'absolute', left: 14, top: 8, fontSize: 150, lineHeight: 156 },
  signs: { position: 'absolute', left: 16, top: 26 },
  figures: { position: 'absolute', left: 16, top: 20, flexDirection: 'row', gap: 18 },
});
