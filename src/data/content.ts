import type { Lang } from './i18n';
export type Link = { label: string; url: string };
type T = Record<Lang, string>;

export type Project = {
  slug: string;
  title: string;
  summary: T;
  role: T;
  tech: string[];
  live: string;
  label?: 'Concept';
  featured?: boolean;
  /** file names in src/assets/screens/ */
  shots: { desktop: string; phone: string };
  alt: T;
};

export const profile = {
  name: 'Yoskar',
  role: { en: 'Website builder & marketer', es: 'Diseño web y marketing' },
  intro: {
    en: 'I build websites and help businesses get found online. Everything here I designed and built myself.',
    es: 'Creo sitios web y ayudo a los negocios a que la gente los encuentre en internet. Todo lo que ves aquí lo diseñé y lo construí yo.',
  },
  about: {
    en: [
      "I'm Yoskar, a website builder and marketer. Before this, I ran a YouTube channel that grew to 18,000 subscribers, which taught me how to get people's attention and keep it.",
      "I'm an optimistic entrepreneur and I'm always looking for something new to learn. If you have a business that needs a better website, I'd like to hear about it.",
    ],
    es: [
      'Soy Yoskar. Creo sitios web y me dedico al marketing. Antes de esto tuve un canal de YouTube que llegó a 18,000 suscriptores, y eso me enseñó a captar la atención de la gente y a mantenerla.',
      'Soy un emprendedor optimista y siempre estoy buscando algo nuevo que aprender. Si tienes un negocio que necesita un mejor sitio web, me encantaría saber de ti.',
    ],
  },
  /** Change to 'https://yoskar.com' once the domain is bought and attached in Vercel. */
  siteUrl: 'https://yoskar.vercel.app',
};

export const projects: Project[] = [
  {
    slug: 'castillo-mundo-king',
    title: 'Castillo Mundo King',
    summary: {
      en: 'A website for a five-storey castle full of surrealist art, built by the artist Rolf Schulz on a hill in Sosúa. It covers the history, the collection and how to visit, in Spanish, English and German.',
      es: 'Un sitio web para un castillo de cinco pisos lleno de arte surrealista, construido por el artista Rolf Schulz en una colina de Sosúa. Cuenta la historia, la colección y cómo visitarlo, en español, inglés y alemán.',
    },
    role: {
      en: 'Designed and built it myself.',
      es: 'Lo diseñé y lo construí yo.',
    },
    tech: ['Astro', 'Vercel'],
    live: 'https://castillo-mundo-king.vercel.app',
    featured: true,
    shots: { desktop: 'castillo-mundo-king-desktop.png', phone: 'castillo-mundo-king-phone.png' },
    alt: {
      en: 'Castillo Mundo King home page: the castle’s white towers beside the title and a “Planifica tu visita” button.',
      es: 'Página de inicio de Castillo Mundo King: las torres blancas del castillo junto al título y un botón «Planifica tu visita».',
    },
  },
  {
    slug: 'polanco',
    title: 'Polanco',
    summary: {
      en: 'A site for a Sosúa workshop that makes aluminium and glass windows, doors and railings to measure. Visitors can browse products and ask for a quote on WhatsApp, in Spanish or English.',
      es: 'Un sitio para un taller de Sosúa que fabrica a la medida ventanas, puertas y barandas de aluminio y vidrio. Los visitantes pueden ver los productos y pedir una cotización por WhatsApp, en español o en inglés.',
    },
    role: {
      en: 'Designed and built it myself.',
      es: 'Lo diseñé y lo construí yo.',
    },
    tech: ['HTML', 'CSS', 'JavaScript', 'Vercel'],
    live: 'https://polanco-puertas-ventanas.vercel.app',
    shots: { desktop: 'polanco-desktop.png', phone: 'polanco-phone.png' },
    alt: {
      en: 'Polanco home page: the headline “Windows, doors and railings, made to measure in Sosúa” next to a sliding window.',
      es: 'Página de inicio de Polanco: el titular «Windows, doors and railings, made to measure in Sosúa» junto a una ventana corrediza.',
    },
  },
  {
    slug: 'serservis-greenline',
    title: 'Serservis GreenLine',
    summary: {
      en: 'A redesign proposal for a solar energy company in Sosúa that sells, installs and maintains solar systems. On phones, the WhatsApp and call buttons stay within reach as you scroll.',
      es: 'Una propuesta de rediseño para una empresa de energía solar en Sosúa que vende, instala y da mantenimiento a sistemas solares. En el celular, los botones de WhatsApp y de llamada siempre quedan a mano mientras bajas por la página.',
    },
    role: {
      en: 'Designed and built it myself.',
      es: 'Lo diseñé y lo construí yo.',
    },
    tech: ['Vite', 'Vercel'],
    live: 'https://serservis-greenline-demo.vercel.app',
    label: 'Concept',
    shots: { desktop: 'serservis-greenline-desktop.png', phone: 'serservis-greenline-phone.png' },
    alt: {
      en: 'Serservis GreenLine home page on a phone: “Energía solar en Sosúa” with WhatsApp and call buttons.',
      es: 'Página de inicio de Serservis GreenLine en un celular: «Energía solar en Sosúa» con botones de WhatsApp y de llamada.',
    },
  },
];

export const youtube = { name: 'yosrbx', subscribers: '18,000', views: 'over 10 million' };

export const socials = {
  instagram: { label: '@yos.rbx', url: 'https://www.instagram.com/yos.rbx/' },
  tiktok: { label: '@yos_rbx', url: 'https://www.tiktok.com/@yos_rbx' },
  github: { label: 'Y0SK4R', url: 'https://github.com/Y0SK4R' },
};

export const contact = {
  email: { label: 'yoskarvanderaa@gmail.com', url: 'mailto:yoskarvanderaa@gmail.com' },
  phone: { label: '+1 829 980 3707', url: 'tel:+18299803707' },
  whatsapp: { label: 'WhatsApp', url: 'https://wa.me/18299803707' },
};

export type Language = { name: T; flag?: 'nl' | 'do' };
export const languages: Language[] = [
  { name: { en: 'Dutch', es: 'Neerlandés' }, flag: 'nl' },
  { name: { en: 'English', es: 'Inglés' } },
  { name: { en: 'Spanish', es: 'Español' }, flag: 'do' },
];

/**
 * Platforms shown as 3D bubbles in the hero.
 * x/y: centre position in % of the hero stage (phone: [x, y] used below 1100px); size in px at desktop; depth: 'front' sits over the name, 'back' behind it.
 * color: sphere base colour; ink: logo colour.
 */
export type Platform = { name: string; logo: string; color: string; ink: string; x: number; y: number; size: number; depth: 'front' | 'back'; phone: [number, number] };
export const platforms: Platform[] = [
  { name: 'Claude', logo: 'claude', color: '#d97757', ink: '#fff7f2', x: 9, y: 14, size: 96, depth: 'front', phone: [10, 12] },
  { name: 'Vercel', logo: 'vercel', color: '#2a2f36', ink: '#ffffff', x: 33, y: 4, size: 60, depth: 'back', phone: [30, 4] },
  { name: 'GitHub', logo: 'github', color: '#30363d', ink: '#ffffff', x: 70, y: 94, size: 62, depth: 'back', phone: [86, 97] },
  { name: 'ChatGPT', logo: 'chatgpt', color: '#10a37f', ink: '#ffffff', x: 18, y: 86, size: 82, depth: 'front', phone: [7, 50] },
  { name: 'Figma', logo: 'figma', color: '#a259ff', ink: '#ffffff', x: 90, y: 74, size: 96, depth: 'front', phone: [93, 46] },
  { name: 'Supabase', logo: 'supabase', color: '#1f3a2e', ink: '#3ecf8e', x: 78, y: 8, size: 74, depth: 'front', phone: [80, 7] },
  { name: 'Windows', logo: 'windows', color: '#0078d4', ink: '#ffffff', x: 52, y: 98, size: 52, depth: 'back', phone: [14, 97] },
  { name: 'Android', logo: 'android', color: '#3ddc84', ink: '#06301a', x: 98, y: 30, size: 58, depth: 'back', phone: [94, 22] },
  { name: 'Apple', logo: 'apple', color: '#3a3f47', ink: '#ffffff', x: 2, y: 55, size: 54, depth: 'back', phone: [50, 100] },
  { name: 'Google', logo: 'google', color: '#eef2f7', ink: '#4285f4', x: 24, y: 40, size: 70, depth: 'front', phone: [8, 80] },
  { name: 'Instagram', logo: 'instagram', color: '#e1306c', ink: '#ffffff', x: 62, y: 2, size: 58, depth: 'back', phone: [64, 3] },
  { name: 'TikTok', logo: 'tiktok', color: '#16181d', ink: '#ffffff', x: 84, y: 44, size: 66, depth: 'front', phone: [74, 97] },
  { name: 'Gemini', logo: 'gemini', color: '#4b6bfb', ink: '#ffffff', x: 42, y: 96, size: 54, depth: 'back', phone: [34, 98] },
  { name: 'DaVinci Resolve', logo: 'davinci', color: '#233a51', ink: '#ffffff', x: 4, y: 90, size: 64, depth: 'front', phone: [50, 6] },
  { name: 'Photoshop', logo: 'photoshop', color: '#001e36', ink: '#31a8ff', x: 96, y: 96, size: 56, depth: 'back', phone: [70, 100] },
];
