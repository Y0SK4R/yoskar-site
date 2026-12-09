// Interface copy for each language. {channel}, {title} and similar slots are filled in by the page.
export type Lang = 'en' | 'es';

export const ui = {
  en: {
    skip: 'Skip to my work',
    navWork: 'Work', navVideos: 'Videos', navAbout: 'About', navContact: 'Contact',
    navSections: 'Sections',
    switchLabel: 'ES', switchName: 'Ver en español',
    platforms: 'Platforms I use',
    seeWork: 'See my work', getInTouch: 'Get in touch',
    newTab: '(opens in a new tab)',
    selectedWork: 'Selected work',
    whatIDid: 'What I did', builtWith: 'Built with', visit: 'Visit {title}', concept: 'Concept',
    moreCode: 'More of my code is on GitHub.', seeGithub: 'See my GitHub', profile: 'profile',
    videosH: 'Before this, I made videos',
    videosP: "My YouTube channel, {channel}, reached 18,000 subscribers and over 10 million views. The channel isn't online anymore, but making videos week after week taught me to finish things and put them in front of people. I still work that way.",
    youtubeChannel: 'YouTube channel {channel}',
    subscribers: 'subscribers', views: 'views',
    stillFind: 'You can still find me on', and: 'and',
    aboutH: 'About me', langsH: 'Languages I speak',
    contactH: 'Want to talk?',
    contactP: 'The quickest way to reach me is email. You can also call or message me on WhatsApp.',
    emailMe: 'Email me', whatsappMe: 'Message me on WhatsApp',
    email: 'Email', phone: 'Phone',
    faqH: 'FAQ', faqP: 'Things people usually ask me before we start.',
  },
  es: {
    skip: 'Ir a mi trabajo',
    navWork: 'Trabajo', navVideos: 'Videos', navAbout: 'Sobre mí', navContact: 'Contacto',
    navSections: 'Secciones',
    switchLabel: 'EN', switchName: 'View in English',
    platforms: 'Plataformas que uso',
    seeWork: 'Ver mi trabajo', getInTouch: 'Contáctame',
    newTab: '(se abre en una pestaña nueva)',
    selectedWork: 'Trabajos seleccionados',
    whatIDid: 'Lo que hice', builtWith: 'Hecho con', visit: 'Visitar {title}', concept: 'Concepto',
    moreCode: 'Hay más de mi código en GitHub.', seeGithub: 'Ver mi GitHub', profile: 'perfil',
    videosH: 'Antes de esto, hacía videos',
    videosP: 'Mi canal de YouTube, {channel}, llegó a 18,000 suscriptores y a más de 10 millones de vistas. El canal ya no está en línea, pero hacer videos semana tras semana me enseñó a terminar las cosas y a mostrárselas a la gente. Sigo trabajando así.',
    youtubeChannel: 'Canal de YouTube {channel}',
    subscribers: 'suscriptores', views: 'vistas',
    stillFind: 'Todavía me puedes encontrar en', and: 'y',
    aboutH: 'Sobre mí', langsH: 'Idiomas que hablo',
    contactH: '¿Hablamos?',
    contactP: 'La forma más rápida de contactarme es por correo. También puedes llamarme o escribirme por WhatsApp.',
    emailMe: 'Escríbeme un correo', whatsappMe: 'Escríbeme por WhatsApp',
    email: 'Correo', phone: 'Teléfono',
    faqH: 'Preguntas frecuentes', faqP: 'Lo que la gente suele preguntarme antes de empezar.',
  },
} satisfies Record<Lang, Record<string, string>>;

export const fill = (s: string, vars: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`);
export const home = (lang: Lang) => (lang === 'en' ? '/' : `/${lang}/`);
