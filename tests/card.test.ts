import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { PNG } from 'pngjs';
import jsQR from 'jsqr';
import { CARD_URL } from '../card/config.mjs';

describe('business card', () => {
  it('points the QR at the stable /card URL', () => {
    expect(CARD_URL).toBe('https://yoskar.com/card');
  });

  it('QR code decodes to the card URL', () => {
    const png = PNG.sync.read(readFileSync('card/out/qr.png'));
    const res = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
    expect(res?.data).toBe('https://yoskar.com/card');
  });

  it('print PDF has exactly two pages, front and back', () => {
    expect(existsSync('card/out/yoskar-card.pdf')).toBe(true);
    const pdf = readFileSync('card/out/yoskar-card.pdf', 'latin1');
    expect(pdf.match(/\/Type\s*\/Page[^s]/g)?.length).toBe(2);
  });

  it('vercel.json redirects /card to the work section, not permanently', () => {
    const v = JSON.parse(readFileSync('vercel.json', 'utf8'));
    expect(v.redirects).toContainEqual({ source: '/card', destination: '/#work', permanent: false });
  });
});
