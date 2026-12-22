import { router, type Href } from 'expo-router';
import { RULE_GROUPS, RULES } from '../../../memory/rules';
import { ROUND } from '../../../quiz/quiz';
import { useStore } from '../../../store/store';
import { Button, Row } from '../../../ui/controls';
import { Icon } from '../../../ui/Icon';
import { Screen } from '../../../ui/Screen';
import { Section } from '../../../ui/Section';
import { Type } from '../../../ui/Type';

export default function Rules() {
  const { known } = useStore();
  return (
    <Screen leading="back" title="Minnesregler" footer={<Button tall label={`Öva, ${ROUND} frågor`} onPress={() => router.push({ pathname: '/quiz', params: { deck: 'minne' } })} />}>
      {RULE_GROUPS.map((g) => (
        <Section key={g} title={g}>
          {RULES.filter((r) => r.group === g).map((r) => (
            <Row key={r.id} onPress={() => router.push(`/lar/regel/${r.id}` as Href)} trailing={known[`ordna:${r.id}`] ? <Icon name="done" size={22} /> : <Icon name="right" size={20} />}>
              <Type variant="heading">{r.name}</Type>
              <Type variant="small" color="muted">{r.use}</Type>
            </Row>
          ))}
        </Section>
      ))}
    </Screen>
  );
}
