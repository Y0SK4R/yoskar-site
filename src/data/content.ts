export type Link = { label: string; url: string };

export type Project = {
  slug: string;
  title: string;
  summary: string;
  role: string;
  tech: string[];
  live: string;
  label?: 'Concept';
  featured?: boolean;
  /** file names in src/assets/screens/ */
  shots: { desktop: string; phone: string };
  alt: string;
};

export const profile = {
  name: 'Yoskar',
  role: 'Website builder & marketer',
  intro: 'I build websites and help businesses get found online. Everything here I designed and built myself.',
  about: [
    "I'm Yoskar, a website builder and marketer. Before this, I ran a YouTube channel that grew to 18,000 subscribers, which taught me how to get people's attention and keep it.",
    "I'm an optimistic entrepreneur and I'm always looking for something new to learn. If you have a business that needs a better website, I'd like to hear about it.",
  ],
  /** Change to 'https://yoskar.com' once the domain is bought and attached in Vercel. */
  siteUrl: 'https://yoskar.vercel.app',
};

export const projects: Project[] = [
  {
    slug: 'castillo-mundo-king',
    title: 'Castillo Mundo King',
    summary:
      'A website for a five-storey castle full of surrealist art, built by the artist Rolf Schulz on a hill in Sosúa. It covers the history, the collection and how to visit, in Spanish, English and German.',
    role: 'Designed and built it myself.',
    tech: ['Astro', 'Vercel'],
    live: 'https://castillo-mundo-king.vercel.app',
    featured: true,
    shots: { desktop: 'castillo-mundo-king-desktop.png', phone: 'castillo-mundo-king-phone.png' },
    alt: 'Castillo Mundo King home page: the castle’s white towers beside the title and a “Planifica tu visita” button.',
  },
  {
    slug: 'polanco',
    title: 'Polanco',
    summary:
      'A site for a Sosúa workshop that makes aluminium and glass windows, doors and railings to measure. Visitors can browse products and ask for a quote on WhatsApp, in Spanish or English.',
    role: 'Designed and built it myself.',
    tech: ['HTML', 'CSS', 'JavaScript', 'Vercel'],
    live: 'https://polanco-puertas-ventanas.vercel.app',
    shots: { desktop: 'polanco-desktop.png', phone: 'polanco-phone.png' },
    alt: 'Polanco home page: the headline “Windows, doors and railings, made to measure in Sosúa” next to a sliding window.',
  },
  {
    slug: 'serservis-greenline',
    title: 'Serservis GreenLine',
    summary:
      'A redesign proposal for a solar energy company in Sosúa that sells, installs and maintains solar systems. On phones, the WhatsApp and call buttons stay within reach as you scroll.',
    role: 'Designed and built it myself.',
    tech: ['Vite', 'Vercel'],
    live: 'https://serservis-greenline-demo.vercel.app',
    label: 'Concept',
    shots: { desktop: 'serservis-greenline-desktop.png', phone: 'serservis-greenline-phone.png' },
    alt: 'Serservis GreenLine home page on a phone: “Energía solar en Sosúa” with WhatsApp and call buttons.',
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
