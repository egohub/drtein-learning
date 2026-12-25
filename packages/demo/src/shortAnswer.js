/** Burmese digits, commas, spaces and a trailing "mL/min" make no difference: all count as 4200. */
export const normaliseShort = (text) =>
  text.normalize('NFC').toLowerCase()
    .replace(/[\u1040-\u1049]/g, (d) => d.charCodeAt(0) - 0x1040)
    .replace(/[\s,]/g, '')
    .replace(/ml(\/min(ute)?)?$/, '');
