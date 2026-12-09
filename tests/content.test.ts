import { describe, it, expect } from 'vitest';
import { profile, projects, socials, contact, youtube, languages, platforms } from '../src/data/content';
import { logos } from '../src/data/logos';

const all = JSON.stringify({ profile, projects, socials, contact, youtube });

describe('content', () => {
  it('uses Yoskar as the identity', () => {
    expect(profile.name).toBe('Yoskar');
    expect(profile.role).toBe('Website builder & marketer');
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
    expect(languages.map((l) => l.name)).toEqual(['Dutch', 'English', 'Spanish']);
    expect(languages.find((l) => l.name === 'Dutch')!.flag).toBe('nl');
    expect(languages.find((l) => l.name === 'Spanish')!.flag).toBe('do');
  });

  it('shows exactly the fifteen platforms, each with a logo', () => {
    expect(platforms.map((p) => p.name)).toEqual(['Claude', 'Vercel', 'GitHub', 'ChatGPT', 'Figma', 'Supabase', 'Windows', 'Android', 'Apple', 'Google', 'Instagram', 'TikTok', 'Gemini', 'DaVinci Resolve', 'Photoshop']);
    for (const p of platforms) expect(logos[p.logo], p.name).toMatch(/^[Mm]/);
  });
});
