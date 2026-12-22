import { router, type Href } from 'expo-router';
import { Row } from './controls';
import { Icon } from './Icon';
import { useColors } from './theme';
import { Type } from './Type';

export function LinkRow({ href, title, text, last }: { href: Href; title: string; text: string; last?: boolean }) {
  const c = useColors();
  return (
    <Row role="link" last={last} onPress={() => router.push(href)} trailing={<Icon name="right" size={18} color={c.muted} />}>
      <Type variant="value">{title}</Type>
      <Type variant="small" color="muted">{text}</Type>
    </Row>
  );
}
