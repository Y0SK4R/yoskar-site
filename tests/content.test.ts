import { describe, it, expect } from 'vitest';
import { profile, projects, socials, contact, youtube, languages, platforms, faq, packages, addons, rd, skills } from '../src/data/content';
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
    expect(faq[0].a.en).toContain('RD$17,999');
    expect(faq[0].a.es).toContain('RD$17,999');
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

describe('pricing', () => {
  it('uses the Option C package prices', () => {
    expect(packages.map((p) => [p.id, p.price, p.renew])).toEqual([['starter', 17999, 6000], ['business', 24999, 6000], ['pro', 34999, 8000]]);
  });
  it('describes the packages broadly, without marketplace features', () => {
    const [starter, business, pro] = packages;
    expect(starter.items.en).toContain('You provide the text and photos');
    expect(business.items.en[0]).toBe('Everything in Starter, plus:');
    expect(pro.items.en).toContain('Two languages, translation included');
    expect(pro.items.en).toContain('3 add-ons of your choice included');
    expect(pro.included).toBe(3);
    expect(starter.included ?? 0).toBe(0); expect(business.included ?? 0).toBe(0);
    expect(JSON.stringify(packages)).not.toMatch(/menu|catalog|menú|catálogo/i);
    for (const p of packages) expect(p.items.es).toHaveLength(p.items.en.length);
  });
  it('has broad add-ons with Spanish labels and prices', () => {
    expect(addons.map((a) => [a.name.es, a.price, !!a.from])).toEqual([
      ['Página extra', 2999, false],
      ['Idioma extra', 3999, false],
      ['Redacción de textos', 2499, false],
      ['Formulario a la medida', 1999, false],
      ['Aceptar pagos en línea', 2249, false],
      ['Conectar mi web con otra herramienta', 2999, true],
      ['Migrar mi contenido actual', 2249, false],
      ['Medir visitas y clics', 2749, false],
      ['Función a la medida', 4999, true],
    ]);
    for (const a of addons) { expect(a.name.en).not.toBe(a.name.es); expect(a.detail.en).not.toBe(a.detail.es); }
    expect(new Set(addons.map((a) => a.id)).size).toBe(addons.length);
  });
  it('every price ends in 9', () => {
    for (const v of [...packages.map((p) => p.price), ...addons.map((a) => a.price)]) expect(v % 10).toBe(9);
  });
  it('formats RD$ prices', () => { expect(rd(18000)).toBe('RD$18,000'); expect(rd(2500)).toBe('RD$2,500'); });
  it('never lists the private minimum', () => {
    expect([...packages.map((p) => p.price), ...addons.map((a) => a.price)]).not.toContain(10000);
  });
});

describe('skills', () => {
  it('covers every skill Yoskar listed, in both languages', () => {
    const en = JSON.stringify(skills.map((s) => [s.title.en, s.text.en]));
    for (const w of ['DaVinci Resolve', 'film', 'Photoshop', 'algorithms', '5 years', 'YouTube', 'Premiere Pro', 'Canva', 'Instagram', 'TikTok', 'own computer', 'engagement', 'AI', 'prompt', 'Android', 'Dutch', 'English', 'Spanish']) expect(en).toContain(w);
    for (const s of skills) { expect(s.title.es).not.toBe(s.title.en); expect(s.text.es).not.toBe(s.text.en); }
  });
  it('points to GitHub for the apps instead of naming them', () => {
    const build = skills.find((s) => s.id === 'build')!;
    expect(build.link?.url).toBe('https://github.com/Y0SK4R');
  });
  it('only uses logos the site has', () => {
    for (const s of skills) for (const l of s.logos ?? []) expect(logos[l], l).toBeTruthy();
  });
});
