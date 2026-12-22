import { drill } from './drill.ts';
import { handSigns } from './figure.ts';
import { converter } from './grid.ts';

handSigns(document.querySelector<HTMLElement>('#tecken')!);
drill(document.querySelector<HTMLElement>('[data-drill]')!);
converter(document.querySelector<HTMLElement>('#omvandla')!);
