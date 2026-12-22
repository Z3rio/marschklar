import { router } from 'expo-router';
import { Hero } from '../../ui/Hero';
import { LinkRow } from '../../ui/LinkRow';

export default function Tools() {
  return (
    <Hero
      tone="spruce"
      title="Koordinater"
      text="MGRS, WGS 84 och SWEREF 99 TM"
      action="Räkna om"
      onPress={() => router.push('/verktyg/koordinater')}
    >
      <LinkRow href="/verktyg/kompass" title="Kompass" text="Grader, streck, gon och kontrabäring" />
      <LinkRow href="/verktyg/bokstavera" title="Bokstavera" text="Text till svenska eller Natos alfabet" />
      <LinkRow href="/verktyg/morse" title="Morse" text="Text till morse och tillbaka, med ljud" />
      <LinkRow href="/verktyg/om" title="Om appen" text="Inget nät, inga konton, ingen position" last />
    </Hero>
  );
}
