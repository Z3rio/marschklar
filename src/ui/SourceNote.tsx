import { Linking, Pressable } from 'react-native';
import type { Source } from '../signal/alphabets';
import { Type } from './Type';

/** Every fact in the app says where it comes from. The link opens in the browser, not in the app. */
export const SourceNote = ({ source }: { source: Source }) => (
  <Pressable accessibilityRole="link" accessibilityHint="Öppnas i webbläsaren" onPress={() => Linking.openURL(source.url)}>
    <Type variant="small" color="muted">
      Källa: <Type variant="small" color="muted" style={{ textDecorationLine: 'underline' }}>{source.title}</Type>. {source.where.replace(/\.$/, '')}. {source.date}.
    </Type>
  </Pressable>
);
