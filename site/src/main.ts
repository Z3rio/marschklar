import { drill } from './drill.ts';
import { numberSeries } from './series.ts';
import { handSigns } from './figure.ts';
import { converter } from './grid.ts';

handSigns(document.querySelector<HTMLElement>('#tecken')!);
drill(document.querySelector<HTMLElement>('[data-drill]')!);
numberSeries(document.querySelector<HTMLElement>('[data-series]')!);
converter(document.querySelector<HTMLElement>('#omvandla')!);
