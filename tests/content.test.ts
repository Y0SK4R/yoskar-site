import { describe, it, expect } from 'vitest';
import { profile, projects, socials, contact, youtube, languages, platforms, faq } from '../src/data/content';
import { logos } from '../src/data/logos';
import { ui } from '../src/data/i18n';

const all = JSON.stringify({ profile, projects, socials, contact, youtube, ui });

describe('content', () => {
  it('uses Yoskar as the identity', () => {
    expect(profile.name).toBe('Yoskar');
    expect(profile.role.en).toBe('Website builder & marketer');
    expect(profile.role.es).toBe('Diseño web y marketing');
  });

  it('has a Spanish version of every piece of copy', () => {
    const keys = (o: object) => Object.keys(o).sort();
    expect(keys(ui.es)).toEqual(keys(ui.en));
    for (const p of projects) for (const f of ['summary', 'role', 'alt'] as const) {
      expect(p[f].es, `${p.slug}.${f}`).toBeTruthy();
      expect(p[f].es).not.toBe(p[f].en);
    }
    expect(profile.about.es).toHaveLength(profile.about.en.length);
    expect(languages.map((l) => l.name.es)).toEqual(['Neerlandés', 'Inglés', 'Español']);
  });

  it('keeps the YouTube facts identical in Spanish', () => {
    expect(ui.es.videosP).toContain('18,000 suscriptores');
    expect(ui.es.videosP).toContain('más de 10 millones de vistas');
  });

  it('has exactly one featured project', () => {
    expect(projects.filter((p) => p.featured)).toHaveLength(1);
    expect(projects.find((p) => p.featured)!.slug).toBe('castillo-mundo-king');
  });

  it('has unique slugs and https live URLs', () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
    for (const p of projects) expect(p.live).toMatch(/^https:\/\//);
  });

  it('labels the Serservis proposal as a concept', () => {
    expect(projects.find((p) => p.slug === 'serservis-greenline')!.label).toBe('Concept');
  });

  it('does not list password-gated sites', () => {
    const urls = projects.map((p) => p.live).join(' ');
    expect(urls).not.toContain('nueva-vida');
    expect(urls).not.toContain('contiandco');
  });

  it('keeps the social handles exact', () => {
    expect(socials.instagram).toEqual({ label: '@yos.rbx', url: 'https://www.instagram.com/yos.rbx/' });
    expect(socials.tiktok).toEqual({ label: '@yos_rbx', url: 'https://www.tiktok.com/@yos_rbx' });
    expect(socials.github.url).toBe('https://github.com/Y0SK4R');
  });

  it('attributes both milestones to YouTube, with no link to the offline channel', () => {
    expect(youtube).toEqual({ name: 'yosrbx', subscribers: '18,000', views: 'over 10 million' });
    expect(all).not.toContain('youtube.com');
  });

  it('uses yosrbx only for the YouTube channel', () => {
    const { youtube: _y, ...rest } = { profile, projects, socials, contact, youtube };
    expect(JSON.stringify(rest)).not.toContain('yosrbx');
    // ui copy only names the channel through the {channel} slot
    expect(JSON.stringify(ui)).not.toContain('yosrbx');
  });

  it('has working contact links', () => {
    expect(contact.email.url).toBe('mailto:yoskarvanderaa@gmail.com');
    expect(contact.phone.url).toBe('tel:+18299803707');
    expect(contact.whatsapp.url).toBe('https://wa.me/18299803707');
  });

  it('ships no placeholders', () => {
    expect(all).not.toMatch(/\[[A-Z][^\]]*\]/);
  });

  it('lists the three languages, with the Dutch and Dominican flags', () => {
    expect(languages.map((l) => l.name.en)).toEqual(['Dutch', 'English', 'Spanish']);
    expect(languages.find((l) => l.name.en === 'Dutch')!.flag).toBe('nl');
    expect(languages.find((l) => l.name.en === 'Spanish')!.flag).toBe('do');
  });

  it('shows exactly the eleven platforms, each with a logo', () => {
    expect(platforms.map((p) => p.name)).toEqual(['Claude', 'Vercel', 'GitHub', 'ChatGPT', 'Android', 'Apple', 'Instagram', 'TikTok', 'Gemini', 'DaVinci Resolve', 'Photoshop']);
    for (const p of platforms) expect(logos[p.logo], p.name).toMatch(/^[Mm]/);
  });
});

describe('faq', () => {
  it('has seven questions, each in English and Spanish', () => {
    expect(faq).toHaveLength(7);
    for (const f of faq) for (const k of ['q', 'a'] as const) {
      expect(f[k].en.trim()).toBeTruthy();
      expect(f[k].es.trim()).toBeTruthy();
      expect(f[k].es).not.toBe(f[k].en);
    }
    for (const f of faq) { expect(f.q.en).toMatch(/\?$/); expect(f.q.es).toMatch(/¿.*\?$/); }
  });
  it('shows the public starting price and never the private minimum', () => {
    expect(faq[0].a.en).toContain('RD$15,000');
    expect(faq[0].a.es).toContain('RD$15,000');
    expect(JSON.stringify({ faq, ui })).not.toMatch(/10,000|10\.000|10000/);
  });
  it('promises no turnaround time or guarantee', () => {
    expect(JSON.stringify(faq)).not.toMatch(/\bdays?\b|\bweeks?\b|días|semanas|guarantee|garant/i);
  });
  it('names the three languages and WhatsApp', () => {
    const en = faq.map((f) => f.a.en).join(' ');
    for (const w of ['Dutch', 'English', 'Spanish', 'WhatsApp']) expect(en).toContain(w);
  });
});
