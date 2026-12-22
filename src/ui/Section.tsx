import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Type } from './Type';

export const Section = ({ title, note, children }: { title: string; note?: string; children: ReactNode }) => (
  <View style={s.section}>
    <Type variant="heading">{title}</Type>
    {note && <Type variant="small" color="muted" style={s.note}>{note}</Type>}
    {children}
  </View>
);
const s = StyleSheet.create({ section: { marginTop: 32 }, note: { marginTop: 3, marginBottom: 4 } });
