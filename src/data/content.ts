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

/** Skills section, grouped. `logos`: keys of src/data/logos.ts shown as small marks; `tags`: short chips. */
export type Skill = { id: string; title: T; text: T; logos?: string[]; tags?: Record<Lang, string[]>; link?: { label: T; url: string } };
export const skills: Skill[] = [
  { id: 'video', logos: ['davinci'],
    title: { en: 'Video editing and filmmaking', es: 'Edición de video y cine' },
    text: { en: 'I edit video and film in DaVinci Resolve and Premiere Pro, and I plan and shoot my own footage. Years of making YouTube videos taught me pacing, cuts and how to keep people watching.',
            es: 'Edito video y cine en DaVinci Resolve y Premiere Pro, y planifico y grabo mi propio material. Años haciendo videos para YouTube me enseñaron ritmo, cortes y cómo mantener a la gente mirando.' },
    tags: { en: ['DaVinci Resolve', 'Premiere Pro', 'Filmmaking'], es: ['DaVinci Resolve', 'Premiere Pro', 'Grabación'] } },
  { id: 'design', logos: ['photoshop'],
    title: { en: 'Photo editing and design', es: 'Edición de fotos y diseño' },
    text: { en: 'I use Photoshop and Canva for thumbnails, social posts and the images on the websites I build.',
            es: 'Uso Photoshop y Canva para miniaturas, publicaciones en redes y las imágenes de los sitios que hago.' },
    tags: { en: ['Photoshop', 'Canva', 'Thumbnails'], es: ['Photoshop', 'Canva', 'Miniaturas'] } },
  { id: 'social', logos: ['instagram', 'tiktok'],
    title: { en: 'Social media and algorithms', es: 'Redes sociales y algoritmos' },
    text: { en: "I've studied how social media algorithms work for 5 years, since my first YouTube channel. I manage Instagram and TikTok accounts, plan content and build engagement, so the right people actually see your posts.",
            es: 'Llevo 5 años estudiando cómo funcionan los algoritmos de las redes sociales, desde mi primer canal de YouTube. Manejo cuentas de Instagram y TikTok, planifico contenido y genero interacción, para que la gente correcta vea tus publicaciones.' },
    tags: { en: ['Instagram', 'TikTok', 'Algorithms', 'Engagement'], es: ['Instagram', 'TikTok', 'Algoritmos', 'Interacción'] } },
  { id: 'build', logos: ['vercel', 'android'],
    title: { en: 'Websites and Android apps', es: 'Sitios web y apps Android' },
    text: { en: 'I design and build websites from scratch, like the ones above, and I also develop Android apps. You can find them on my GitHub.',
            es: 'Diseño y construyo sitios web desde cero, como los de arriba, y también desarrollo apps para Android. Las puedes ver en mi GitHub.' },
    link: { label: { en: 'See my GitHub', es: 'Ver mi GitHub' }, url: 'https://github.com/Y0SK4R' },
    tags: { en: ['Web design', 'Web development', 'Android'], es: ['Diseño web', 'Desarrollo web', 'Android'] } },
  { id: 'ai', logos: ['chatgpt', 'gemini', 'claude'],
    title: { en: 'AI tools and prompting', es: 'Herramientas de IA y prompts' },
    text: { en: 'I work with AI every day, from ChatGPT, Gemini and Claude to models I run on my own computer, and I know how to prompt them well, which lets me get more done, faster, for the people I work with.',
            es: 'Trabajo con IA todos los días, desde ChatGPT, Gemini y Claude hasta modelos que corro en mi propia computadora, y sé cómo darles buenas instrucciones, lo que me permite hacer más, y más rápido, para la gente con la que trabajo.' },
    tags: { en: ['ChatGPT', 'Gemini', 'Claude', 'Local models', 'Prompting'], es: ['ChatGPT', 'Gemini', 'Claude', 'Modelos locales', 'Prompts'] } },
  { id: 'talk',
    title: { en: 'Communication and languages', es: 'Comunicación e idiomas' },
    text: { en: 'I explain things clearly and keep you in the loop. I speak Dutch, English and Spanish, so we can work in whichever is easiest for you.',
            es: 'Explico las cosas con claridad y te mantengo al tanto. Hablo neerlandés, inglés y español, así que podemos trabajar en el que te resulte más cómodo.' },
    tags: { en: ['Dutch', 'English', 'Spanish'], es: ['Neerlandés', 'Inglés', 'Español'] } },
];

/** Option C pricing: every package includes the first year of hosting and small changes ("Care"). Prices in RD$. */
/** included: how many add-ons of the client's choice come free with the package (the most expensive ones they pick). */
export type Package = { id: 'starter' | 'business' | 'pro'; name: T; price: number; renew: number; included?: number; items: Record<Lang, string[]> };
export const packages: Package[] = [
  {
    id: 'starter', name: { en: 'Starter', es: 'Inicial' }, price: 17999, renew: 6000,
    items: {
      en: ['A one-page website', 'Custom design', 'Works on phones and computers', 'WhatsApp or contact button', '2 rounds of changes', 'You provide the text and photos'],
      es: ['Un sitio de una página', 'Diseño a la medida', 'Funciona en celulares y computadoras', 'Botón de WhatsApp o de contacto', '2 rondas de cambios', 'Tú aportas los textos y las fotos'],
    },
  },
  {
    id: 'business', name: { en: 'Business', es: 'Negocio' }, price: 24999, renew: 6000,
    items: {
      en: ['Everything in Starter, plus:', 'Up to 4 pages', 'Contact form', 'Basic Google setup', '3 rounds of changes'],
      es: ['Todo lo de Inicial, más:', 'Hasta 4 páginas', 'Formulario de contacto', 'Configuración básica en Google', '3 rondas de cambios'],
    },
  },
  {
    id: 'pro', name: { en: 'Pro', es: 'Pro' }, price: 34999, renew: 8000, included: 3,
    items: {
      en: ['Everything in Business, plus:', 'Up to 8 pages', 'Two languages, translation included', '3 add-ons of your choice included', '4 rounds of changes'],
      es: ['Todo lo de Negocio, más:', 'Hasta 8 páginas', 'Dos idiomas, traducción incluida', '3 extras a tu elección incluidos', '4 rondas de cambios'],
    },
  },
];

/** Optional add-ons, available with any package. `from`: the price is a starting price. */
export type Addon = { id: string; name: T; detail: T; price: number; from?: boolean };
export const addons: Addon[] = [
  { id: 'page', price: 2999,
    name: { en: 'Extra page', es: 'Página extra' },
    detail: { en: 'One more page for anything you want to show.', es: 'Una página más para lo que quieras mostrar.' } },
  { id: 'language', price: 3999,
    name: { en: 'Extra language', es: 'Idioma extra' },
    detail: { en: 'Your site in one more language, translation included.', es: 'Tu sitio en un idioma más, con la traducción incluida.' } },
  { id: 'copy', price: 2499,
    name: { en: 'I write your text', es: 'Redacción de textos' },
    detail: { en: 'I write the text for your site, so you only have to approve it.', es: 'Escribo los textos de tu sitio; tú solo los apruebas.' } },
  { id: 'form', price: 1999,
    name: { en: 'Custom form', es: 'Formulario a la medida' },
    detail: { en: 'A form for requests, bookings or signups, sent to your email.', es: 'Un formulario para solicitudes, reservas o registros, que llega a tu correo.' } },
  { id: 'payments', price: 2249,
    name: { en: 'Accept online payments', es: 'Aceptar pagos en línea' },
    detail: { en: 'Payment links or buttons, using your payment provider.', es: 'Enlaces o botones de pago con tu proveedor de pagos.' } },
  { id: 'integration', price: 2999, from: true,
    name: { en: 'Connect another tool', es: 'Conectar mi web con otra herramienta' },
    detail: { en: 'Link your site to a tool you already use, like Google Sheets.', es: 'Conecta tu sitio con una herramienta que ya usas, como Google Sheets.' } },
  { id: 'migration', price: 2249,
    name: { en: 'Move your current content', es: 'Migrar mi contenido actual' },
    detail: { en: 'Bring over the text and images from your current site or documents.', es: 'Paso los textos e imágenes de tu sitio actual o tus documentos.' } },
  { id: 'tracking', price: 2749,
    name: { en: 'Measure visits and clicks', es: 'Medir visitas y clics' },
    detail: { en: 'See how many people visit and what they click.', es: 'Mira cuánta gente te visita y qué toca.' } },
  { id: 'custom', price: 4999, from: true,
    name: { en: 'Custom feature', es: 'Función a la medida' },
    detail: { en: 'Something your site needs that is not on this list.', es: 'Algo que tu sitio necesita y que no está en esta lista.' } },
];

export const rd = (n: number) => `RD$${n.toLocaleString('en-US')}`;

export type Faq = { q: T; a: T };

/** Questions shown in the FAQ section, in this order. The only price on the site is the public starting price. */
export const faq: Faq[] = [
  {
    q: { en: 'How much does a website for my business cost?', es: '¿Cuánto cuesta una página web para mi negocio?' },
    a: {
      en: "A custom one-page site starts at RD$17,999, and that includes the first year of hosting and small changes. You get up to four sections, a layout made for your business, a design that works well on phones, a WhatsApp button and two rounds of changes. Bigger sites and extras are in the price calculator above. I'll send you the final price with your quote.",
      es: 'Un sitio de una página hecho a la medida empieza desde RD$17,999, e incluye el primer año de hospedaje y cambios pequeños. Tienes hasta cuatro secciones, un diseño pensado para tu negocio y para el celular, un botón de WhatsApp y dos rondas de cambios. Los sitios más grandes y los extras están en la calculadora de precios de arriba. El precio final te lo envío con tu cotización.',
    },
  },
  {
    q: { en: 'I already have Instagram. Why would I need a website?', es: 'Ya tengo Instagram. ¿Para qué me serviría una web?' },
    a: {
      en: "Instagram is great for showing what you do, but people who search on Google won't find you there, and your information gets lost between posts. A website shows up in search and puts your services, hours, location and WhatsApp in one place. You can link to it from your Instagram too.",
      es: 'Instagram sirve para mostrar lo que haces, pero quien te busca en Google no te encuentra ahí, y tu información se pierde entre publicaciones. Una web aparece en las búsquedas y reúne tus servicios, horarios, ubicación y WhatsApp en un solo lugar. Y puedes enlazarla desde tu Instagram.',
    },
  },
  {
    q: { en: 'What do you need from me to get started?', es: '¿Qué necesitas de mí para empezar?' },
    a: {
      en: "Your text and photos, the services you offer, your hours, your location and your WhatsApp number. Your logo too, if you have one. Send me what you have and we'll go from there.",
      es: 'Tus textos y fotos, los servicios que ofreces, tu horario, tu ubicación y tu número de WhatsApp. Tu logo también, si tienes uno. Mándame lo que tengas y partimos de ahí.',
    },
  },
  {
    q: { en: 'How long does it take to have the website ready?', es: '¿Cuánto tiempo toma tener la web lista?' },
    a: {
      en: "It depends on the size of the site and how quickly I get your text and photos. When I send you the quote, I'll also give you a date.",
      es: 'Depende del tamaño del sitio y de qué tan rápido me lleguen tus textos y fotos. Cuando te envíe la cotización, también te doy una fecha.',
    },
  },
  {
    q: { en: 'Do I have to pay anything every year?', es: '¿Tengo que pagar algo cada año?' },
    a: {
      en: "The first year of hosting and small changes is included. After that, it's RD$6,000 a year (RD$8,000 for Pro) if you want me to keep looking after your site. Your domain name (like yourbusiness.com) also renews every year. Its price depends on the name and the ending you pick, so I'll check it and include it in your quote.",
      es: 'El primer año de hospedaje y cambios pequeños está incluido. Después, son RD$6,000 al año (RD$8,000 para Pro) si quieres que siga cuidando tu sitio. Tu dominio (como tunegocio.com) también se renueva cada año. Su precio depende del nombre y de la terminación que elijas, así que lo reviso y lo incluyo en tu cotización.',
    },
  },
  {
    q: { en: 'How do I change my photos, prices or hours later?', es: '¿Cómo cambio mis fotos, precios u horarios después?' },
    a: {
      en: "Just send me the change on WhatsApp and I'll update it for you. While your yearly plan is active, small changes like a new photo, a price or your hours are included: one a month.",
      es: 'Solo mándame el cambio por WhatsApp y yo lo actualizo. Mientras tu plan anual esté activo, los cambios pequeños, como una foto nueva, un precio o tu horario, están incluidos: uno al mes.',
    },
  },
  {
    q: { en: 'Which languages can we work in?', es: '¿En qué idiomas podemos trabajar?' },
    a: {
      en: 'Dutch, English or Spanish, whichever is easiest for you. I can also make your site in more than one language, like the Castillo Mundo King site in Spanish, English and German.',
      es: 'En neerlandés, inglés o español, el que te resulte más cómodo. También puedo hacer tu sitio en más de un idioma, como el de Castillo Mundo King, en español, inglés y alemán.',
    },
  },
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
  { name: 'Android', logo: 'android', color: '#3ddc84', ink: '#06301a', x: 90, y: 72, size: 90, depth: 'front', phone: [94, 30] },
  { name: 'Apple', logo: 'apple', color: '#3a3f47', ink: '#ffffff', x: 2, y: 55, size: 54, depth: 'back', phone: [50, 100] },
  { name: 'Instagram', logo: 'instagram', color: '#e1306c', ink: '#ffffff', x: 78, y: 8, size: 76, depth: 'front', phone: [80, 7] },
  { name: 'TikTok', logo: 'tiktok', color: '#16181d', ink: '#ffffff', x: 84, y: 44, size: 66, depth: 'front', phone: [74, 97] },
  { name: 'Gemini', logo: 'gemini', color: '#4b6bfb', ink: '#ffffff', x: 42, y: 96, size: 54, depth: 'back', phone: [34, 98] },
  { name: 'DaVinci Resolve', logo: 'davinci', color: '#233a51', ink: '#ffffff', x: 4, y: 90, size: 64, depth: 'front', phone: [50, 6] },
  { name: 'Photoshop', logo: 'photoshop', color: '#001e36', ink: '#31a8ff', x: 96, y: 96, size: 56, depth: 'back', phone: [70, 100] },
];
