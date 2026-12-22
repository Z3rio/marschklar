import { router } from 'expo-router';
import { Hero } from '../../ui/Hero';
import { LinkRow } from '../../ui/LinkRow';

export default function Learn() {
  return (
    <Hero
      tone="lingon"
      title="Adam, Bertil, Cesar"
      text="Försvarsmaktens bokstaveringsalfabet"
      action="Visa alfabetet"
      onPress={() => router.push('/lar/alfabet')}
    >
      <LinkRow href="/lar/alfabet?id=nato" title="Natos alfabet" text="Alfa, Bravo, Charlie" />
      <LinkRow href="/lar/morse" title="Morsetabellen" text="Bokstäver, siffror och skiljetecken" last />
    </Hero>
  );
}
