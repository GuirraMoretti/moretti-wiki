import { DEFAULT_LOCALE, type Locale, type NavKey } from "./config";

export interface Dictionary {
  site: {
    name: string;
    fullName: string;
    headline: string;
  };
  nav: Record<NavKey, string>;
  footer: {
    rights: string;
    email: string;
    scheduleChat: string;
    linkedin: string;
    github: string;
    designSystem: string;
  };
  a11y: {
    primaryNav: string;
    languageSwitcher: string;
    openMenu: string;
    closeMenu: string;
    skipToContent: string;
    switchToDark: string;
    switchToLight: string;
    perspectiveFilter: string;
  };
  placeholders: Record<NavKey, { title: string; description: string }>;
  notFound: {
    title: string;
    description: string;
    backHome: string;
  };
  landing: {
    moreAboutMe: string;
    viewAll: string;
    selectHonors: string;
    recentNews: string;
    recentResearch: string;
    featuredProjects: string;
    contactPrompt: string;
    orConnector: string;
    openForChat: string;
    viewPaper: string;
    viewRepo: string;
    readMore: string;
    photoPlaceholder: string;
    pillarBuilder: string;
    pillarResearch: string;
    lensAll: string;
    lensBuilder: string;
    lensResearch: string;
    momentumEyebrow: string;
    systemsEyebrow: string;
    researchEyebrow: string;
    honorsEyebrow: string;
  };
  pages: {
    aboutSubtitle: string;
    projectsSubtitle: string;
    researchSubtitle: string;
    newsSubtitle: string;
    notesSubtitle: string;
    cvSubtitle: string;
    designSystemTitle: string;
    designSystemSubtitle: string;
    allCategories: string;
    backToNotes: string;
    emptyState: string;
    downloadPdf: string;
    printCv: string;
    experience: string;
    education: string;
    honors: string;
    certifications: string;
    languages: string;
    skills: string;
  };
  blog: {
    subtitle: string;
    searchPlaceholder: string;
    allTopics: string;
    featured: string;
    minRead: string;
    backToBlog: string;
    copyCode: string;
    copied: string;
    clearFilters: string;
    noResults: string;
    emptyState: string;
    toggleTheme: string;
    closeImage: string;
    relatedLinks: string;
    aiAssistedNote: string;
    clickToZoom: string;
    enjoyedReading: string;
    thumbsUpLabel: string;
    commentsHeading: string;
    commentNameLabel: string;
    commentNamePlaceholder: string;
    commentBodyLabel: string;
    commentBodyPlaceholder: string;
    commentSubmit: string;
    commentSubmitting: string;
    commentPublished: string;
    commentPending: string;
    commentRateLimited: string;
    commentError: string;
  };
}

export type PartialDictionary = {
  [K in keyof Dictionary]?: Partial<Dictionary[K]>;
};

const EN_DICTIONARY: Dictionary = {
  site: {
    name: "Guilherme Moretti",
    fullName: "Guilherme Lima Moretti",
    headline: "Product Ops / AI Builder + Research",
  },
  nav: {
    home: "Home",
    about: "About",
    blog: "Blog",
    projects: "Projects",
    research: "Research",
    news: "Updates",
    notes: "Notes",
    cv: "CV",
  },
  footer: {
    rights: "Guilherme Lima Moretti",
    email: "Email",
    scheduleChat: "Schedule a chat",
    linkedin: "LinkedIn",
    github: "GitHub",
    designSystem: "Design System",
  },
  a11y: {
    primaryNav: "Primary navigation",
    languageSwitcher: "Language switcher",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
    skipToContent: "Skip to content",
    switchToDark: "Switch to dark mode",
    switchToLight: "Switch to light mode",
    perspectiveFilter: "Filter homepage by perspective",
  },
  placeholders: {
    home: {
      title: "Home",
      description:
        "Landing page content (bio, availability callout, honors, news, research, and featured projects) will be implemented in Story 2.",
    },
    about: {
      title: "About",
      description:
        "Full biography, career narrative, and background will be implemented in Story 3.",
    },
    blog: {
      title: "Blog",
      description: "Essays and field notes on AI, Product Ops, and research.",
    },
    projects: {
      title: "Projects",
      description:
        "Selected engineering, Product Ops, and AI projects will be implemented in Story 3.",
    },
    research: {
      title: "Research",
      description:
        "Publications, posters, and undergraduate thesis will be implemented in Story 3.",
    },
    news: {
      title: "News",
      description:
        "Chronological milestones and updates will be implemented in Story 3.",
    },
    notes: {
      title: "Notes",
      description:
        "Essays and technical notes on Product Ops, AI, and PKM will be implemented in Story 3.",
    },
    cv: {
      title: "CV",
      description:
        "Structured curriculum vitae and downloadable PDF will be implemented in Story 3.",
    },
  },
  notFound: {
    title: "Page not found",
    description: "The page you are looking for does not exist or was moved.",
    backHome: "Back to Home",
  },
  landing: {
    moreAboutMe: "More about me",
    viewAll: "View all",
    selectHonors: "Select Honors",
    recentNews: "Updates",
    recentResearch: "Research & Publications",
    featuredProjects: "Selected Work",
    contactPrompt: "Feel free to reach out at",
    orConnector: "or",
    openForChat: "Open for a quick chat",
    viewPaper: "View publication",
    viewRepo: "View repository",
    readMore: "Read more",
    photoPlaceholder: "Photo placeholder",
    pillarBuilder: "Product & AI Systems",
    pillarResearch: "Peer-Reviewed Research",
    lensAll: "All",
    lensBuilder: "Builder & Production",
    lensResearch: "Research & Academic",
    momentumEyebrow: "Recent Momentum",
    systemsEyebrow: "Builder Pillar",
    researchEyebrow: "Research Pillar",
    honorsEyebrow: "Recognition",
  },
  pages: {
    aboutSubtitle: "How Product Operations, AI engineering, and applied research run together.",
    projectsSubtitle: "Selected systems, internal tools, and AI workflows built for production and research.",
    researchSubtitle: "Peer-reviewed publications, scientific posters, and academic research.",
    newsSubtitle: "Milestones, publications, and updates in reverse chronological order.",
    notesSubtitle: "Working notes and essays on Product Ops, Agentic AI, and knowledge systems.",
    cvSubtitle: "Structured curriculum vitae covering industry, research, and education.",
    designSystemTitle: "Design System",
    designSystemSubtitle: "Swiss-Tech Research Lab tokens, typography, motion rules, and live UI primitives.",
    allCategories: "All",
    backToNotes: "Back to Notes",
    emptyState: "No published items yet.",
    downloadPdf: "Download CV (PDF)",
    printCv: "Print / Save as PDF",
    experience: "Experience",
    education: "Education",
    honors: "Honors & Awards",
    certifications: "Certifications",
    languages: "Languages",
    skills: "Core Competencies",
  },
  blog: {
    subtitle:
      "Essays and field notes on applied AI workflows, Product Ops, and research.",
    searchPlaceholder: "Search articles...",
    allTopics: "All",
    featured: "featured",
    minRead: "min read",
    backToBlog: "Back to blog",
    copyCode: "Copy",
    copied: "Copied",
    clearFilters: "Clear filters",
    noResults: "No articles matched your search or filter.",
    emptyState: "No articles published yet.",
    toggleTheme: "Toggle reading theme",
    closeImage: "Close image preview",
    relatedLinks: "Related Links",
    aiAssistedNote:
      "This article was written with AI assistance. The ideas, research and final edit are the author's own.",
    clickToZoom: "Click image to zoom",
    enjoyedReading: "Did you enjoy reading this?",
    thumbsUpLabel: "Thumbs up",
    commentsHeading: "Got any thoughts on reading? Share them below!",
    commentNameLabel: "Your name",
    commentNamePlaceholder: "Your name",
    commentBodyLabel: "Comment",
    commentBodyPlaceholder: "Share a thought, question, or counterexample...",
    commentSubmit: "Post comment",
    commentSubmitting: "Posting...",
    commentPublished: "Thanks! Your comment is live.",
    commentPending:
      "Thanks! Your comment has been received and is awaiting moderation.",
    commentRateLimited:
      "You've posted several comments recently. Please wait a little before posting again.",
    commentError: "Could not submit your comment. Please try again.",
  },
};

const PT_DICTIONARY: PartialDictionary = {
  site: {
    name: "Guilherme Moretti",
    fullName: "Guilherme Lima Moretti",
    headline: "Product Ops / AI Builder + Pesquisa",
  },
  nav: {
    home: "Início",
    about: "Sobre",
    blog: "Blog",
    projects: "Projetos",
    research: "Pesquisa",
    news: "Atualizações",
    notes: "Notas",
    cv: "Currículo",
  },
  footer: {
    rights: "Guilherme Lima Moretti",
    email: "E-mail",
    scheduleChat: "Agendar conversa",
    linkedin: "LinkedIn",
    github: "GitHub",
    designSystem: "Design System",
  },
  a11y: {
    primaryNav: "Navegação principal",
    languageSwitcher: "Seletor de idioma",
    openMenu: "Abrir menu de navegação",
    closeMenu: "Fechar menu de navegação",
    skipToContent: "Ir para o conteúdo",
    switchToDark: "Alternar para modo escuro",
    switchToLight: "Alternar para modo claro",
    perspectiveFilter: "Filtrar página inicial por perspectiva",
  },
  placeholders: {
    home: {
      title: "Início",
      description:
        "O conteúdo da página inicial (bio, disponibilidade, reconhecimentos, novidades, pesquisa e projetos em destaque) será implementado na Story 2.",
    },
    about: {
      title: "Sobre",
      description:
        "Biografia completa, trajetória e formação serão implementadas na Story 3.",
    },
    projects: {
      title: "Projetos",
      description:
        "Projetos selecionados de engenharia, Product Ops e IA serão implementados na Story 3.",
    },
    research: {
      title: "Pesquisa",
      description:
        "Publicações, pôsteres e TCC serão implementados na Story 3.",
    },
    news: {
      title: "Novidades",
      description:
        "Marcos e atualizações em ordem cronológica serão implementados na Story 3.",
    },
    notes: {
      title: "Notas",
      description:
        "Artigos e notas técnicas sobre Product Ops, IA e PKM serão implementados na Story 3.",
    },
    cv: {
      title: "Currículo",
      description:
        "Currículo estruturado e PDF para download serão implementados na Story 3.",
    },
  },
  notFound: {
    title: "Página não encontrada",
    description: "A página que você procura não existe ou foi movida.",
    backHome: "Voltar ao Início",
  },
  landing: {
    moreAboutMe: "Mais sobre mim",
    viewAll: "Ver todos",
    selectHonors: "Reconhecimentos",
    recentNews: "Atualizações",
    recentResearch: "Pesquisa e Publicações",
    featuredProjects: "Trabalhos Selecionados",
    contactPrompt: "Fique à vontade para escrever para",
    orConnector: "ou",
    openForChat: "Aberto para um bate-papo",
    viewPaper: "Ver publicação",
    viewRepo: "Ver repositório",
    readMore: "Saiba mais",
    photoPlaceholder: "Espaço para foto",
    pillarBuilder: "Sistemas de Produto & IA",
    pillarResearch: "Pesquisa Revisada por Pares",
    lensAll: "Tudo",
    lensBuilder: "Builder & Produção",
    lensResearch: "Pesquisa & Acadêmico",
    momentumEyebrow: "Ritmo Recente",
    systemsEyebrow: "Pilar Builder",
    researchEyebrow: "Pilar Pesquisa",
    honorsEyebrow: "Reconhecimento",
  },
  pages: {
    aboutSubtitle: "Como Product Operations, engenharia de IA e pesquisa aplicada caminham juntas.",
    projectsSubtitle: "Sistemas, ferramentas internas e workflows de IA construídos para produção e pesquisa.",
    researchSubtitle: "Publicações revisadas por pares, pôsteres científicos e pesquisa acadêmica.",
    newsSubtitle: "Marcos, publicações e atualizações em ordem cronológica inversa.",
    notesSubtitle: "Notas e ensaios sobre Product Ops, IA Agêntica e gestão do conhecimento.",
    cvSubtitle: "Currículo estruturado reunindo experiência, pesquisa e formação acadêmica.",
    designSystemTitle: "Design System",
    designSystemSubtitle: "Tokens, tipografia, regras de movimento e primitivos de interface em tempo real.",
    allCategories: "Todos",
    backToNotes: "Voltar para Notas",
    emptyState: "Nenhum item publicado ainda.",
    downloadPdf: "Baixar Currículo (PDF)",
    printCv: "Imprimir / Salvar em PDF",
    experience: "Experiência",
    education: "Formação Acadêmica",
    honors: "Reconhecimentos e Prêmios",
    certifications: "Certificações",
    languages: "Idiomas",
    skills: "Competências Principais",
  },
  blog: {
    subtitle:
      "Ensaios e notas práticas sobre workflows de IA aplicada, Product Ops e pesquisa.",
    searchPlaceholder: "Buscar artigos...",
    allTopics: "Todos",
    featured: "destaque",
    minRead: "min de leitura",
    backToBlog: "Voltar ao blog",
    copyCode: "Copiar",
    copied: "Copiado",
    clearFilters: "Limpar filtros",
    noResults: "Nenhum artigo encontrado para essa busca ou filtro.",
    emptyState: "Nenhum artigo publicado ainda.",
    toggleTheme: "Alternar tema de leitura",
    closeImage: "Fechar imagem",
    relatedLinks: "Links Relacionados",
    aiAssistedNote:
      "Este artigo foi escrito com assistência de IA. As ideias, a pesquisa e a edição final são do autor.",
    clickToZoom: "Clique para ampliar",
    enjoyedReading: "Curtiu a leitura?",
    thumbsUpLabel: "Curtir artigo",
    commentsHeading: "Ficou com alguma reflexão sobre a leitura? Compartilhe abaixo!",
    commentNameLabel: "Seu nome",
    commentNamePlaceholder: "Seu nome",
    commentBodyLabel: "Comentário",
    commentBodyPlaceholder: "Compartilhe uma ideia, dúvida ou ponto de vista...",
    commentSubmit: "Publicar comentário",
    commentSubmitting: "Publicando...",
    commentPublished: "Obrigado! Seu comentário foi publicado.",
    commentPending:
      "Obrigado! Seu comentário foi recebido e aguarda moderação.",
    commentRateLimited:
      "Você enviou vários comentários recentemente. Aguarde um pouco antes de comentar novamente.",
    commentError: "Não foi possível enviar seu comentário. Tente novamente.",
  },
};

const ES_DICTIONARY: PartialDictionary = {
  site: {
    name: "Guilherme Moretti",
    fullName: "Guilherme Lima Moretti",
    headline: "Product Ops / AI Builder + Investigación",
  },
  nav: {
    home: "Inicio",
    about: "Acerca de",
    blog: "Blog",
    projects: "Proyectos",
    research: "Investigación",
    news: "Actualizaciones",
    notes: "Notas",
    cv: "CV",
  },
  footer: {
    rights: "Guilherme Lima Moretti",
    email: "Correo",
    scheduleChat: "Agendar una charla",
    linkedin: "LinkedIn",
    github: "GitHub",
    designSystem: "Design System",
  },
  a11y: {
    primaryNav: "Navegación principal",
    languageSwitcher: "Selector de idioma",
    openMenu: "Abrir menú de navegación",
    closeMenu: "Cerrar menú de navegación",
    skipToContent: "Saltar al contenido",
    switchToDark: "Cambiar a modo oscuro",
    switchToLight: "Cambiar a modo claro",
    perspectiveFilter: "Filtrar inicio por perspectiva",
  },
  placeholders: {
    home: {
      title: "Inicio",
      description:
        "El contenido de la página principal (bio, disponibilidad, reconocimientos, noticias, investigación y proyectos destacados) se implementará en la Story 2.",
    },
    about: {
      title: "Acerca de",
      description:
        "Biografía completa, trayectoria y formación se implementarán en la Story 3.",
    },
    projects: {
      title: "Proyectos",
      description:
        "Proyectos seleccionados de ingeniería, Product Ops e IA se implementarán en la Story 3.",
    },
    research: {
      title: "Investigación",
      description:
        "Publicaciones, pósteres y tesis de grado se implementarán en la Story 3.",
    },
    news: {
      title: "Noticias",
      description:
        "Hitos y actualizaciones cronológicas se implementarán en la Story 3.",
    },
    notes: {
      title: "Notas",
      description:
        "Ensayos y notas técnicas sobre Product Ops, IA y PKM se implementarán en la Story 3.",
    },
    cv: {
      title: "CV",
      description:
        "Currículum estructurado y PDF descargable se implementarán en la Story 3.",
    },
  },
  notFound: {
    title: "Página no encontrada",
    description: "La página que buscas no existe o fue movida.",
    backHome: "Volver al Inicio",
  },
  landing: {
    moreAboutMe: "Más sobre mí",
    viewAll: "Ver todos",
    selectHonors: "Reconocimientos",
    recentNews: "Actualizaciones",
    recentResearch: "Investigación y Publicaciones",
    featuredProjects: "Trabajo Destacado",
    contactPrompt: "Puedes escribirme a",
    orConnector: "o",
    openForChat: "Abierto a una charla rápida",
    viewPaper: "Ver publicación",
    viewRepo: "Ver repositorio",
    readMore: "Leer más",
    photoPlaceholder: "Espacio para foto",
    pillarBuilder: "Sistemas de Producto e IA",
    pillarResearch: "Investigación Revisada por Pares",
    lensAll: "Todo",
    lensBuilder: "Builder y Producción",
    lensResearch: "Investigación y Academia",
    momentumEyebrow: "Ritmo Reciente",
    systemsEyebrow: "Pilar Builder",
    researchEyebrow: "Pilar Investigación",
    honorsEyebrow: "Reconocimiento",
  },
  pages: {
    aboutSubtitle: "Cómo Product Operations, ingeniería de IA e investigación aplicada trabajan juntas.",
    projectsSubtitle: "Sistemas, herramientas internas y flujos de IA construidos para producción e investigación.",
    researchSubtitle: "Publicaciones revisadas por pares, pósteres científicos e investigación académica.",
    newsSubtitle: "Hitos, publicaciones y actualizaciones en orden cronológico inverso.",
    notesSubtitle: "Notas y ensayos sobre Product Ops, IA Agéntica y sistemas de conocimiento.",
    cvSubtitle: "Currículum estructurado que reúne industria, investigación y formación.",
    designSystemTitle: "Design System",
    designSystemSubtitle: "Tokens, tipografía, reglas de movimiento y primitivos de interfaz en vivo.",
    allCategories: "Todos",
    backToNotes: "Volver a Notas",
    emptyState: "Aún no hay elementos publicados.",
    downloadPdf: "Descargar CV (PDF)",
    printCv: "Imprimir / Guardar en PDF",
    experience: "Experiencia",
    education: "Educación",
    honors: "Reconocimientos y Premios",
    certifications: "Certificaciones",
    languages: "Idiomas",
    skills: "Competencias Clave",
  },
  blog: {
    subtitle:
      "Ensayos y notas prácticas sobre flujos de IA aplicada, Product Ops e investigación.",
    searchPlaceholder: "Buscar artículos...",
    allTopics: "Todos",
    featured: "destacado",
    minRead: "min de lectura",
    backToBlog: "Volver al blog",
    copyCode: "Copiar",
    copied: "Copiado",
    clearFilters: "Limpiar filtros",
    noResults: "Ningún artículo coincide con tu búsqueda o filtro.",
    emptyState: "Aún no hay artículos publicados.",
    toggleTheme: "Cambiar tema de lectura",
    closeImage: "Cerrar imagen",
    relatedLinks: "Enlaces Relacionados",
    aiAssistedNote:
      "Este artículo se escribió con asistencia de IA. Las ideas, la investigación y la edición final son del autor.",
    clickToZoom: "Haz clic para ampliar",
    enjoyedReading: "¿Disfrutaste la lectura?",
    thumbsUpLabel: "Me gusta",
    commentsHeading: "¿Tienes alguna reflexión sobre la lectura? ¡Compártela abajo!",
    commentNameLabel: "Tu nombre",
    commentNamePlaceholder: "Tu nombre",
    commentBodyLabel: "Comentario",
    commentBodyPlaceholder: "Comparte una idea, pregunta o contraejemplo...",
    commentSubmit: "Publicar comentario",
    commentSubmitting: "Publicando...",
    commentPublished: "¡Gracias! Tu comentario ya está publicado.",
    commentPending:
      "¡Gracias! Tu comentario fue recibido y está pendiente de moderación.",
    commentRateLimited:
      "Has enviado varios comentarios recientemente. Espera un poco antes de comentar de nuevo.",
    commentError: "No se pudo enviar tu comentario. Inténtalo de nuevo.",
  },
};

const DICTIONARIES: Record<Locale, PartialDictionary> = {
  en: EN_DICTIONARY,
  pt: PT_DICTIONARY,
  es: ES_DICTIONARY,
};

function mergeSection<T extends Record<string, unknown>>(
  base: T,
  override?: Partial<T>
): T {
  if (!override) return { ...base };
  const merged = { ...base };
  for (const key of Object.keys(override) as Array<keyof T>) {
    const value = override[key];
    if (value !== undefined && value !== "") {
      merged[key] = value as T[keyof T];
    }
  }
  return merged;
}

export function getDictionary(
  locale: Locale,
  customOverride?: PartialDictionary
): Dictionary {
  const localized =
    customOverride ??
    (locale === DEFAULT_LOCALE ? undefined : DICTIONARIES[locale]);

  if (!localized) {
    return EN_DICTIONARY;
  }

  return {
    site: mergeSection(EN_DICTIONARY.site, localized.site),
    nav: mergeSection(EN_DICTIONARY.nav, localized.nav),
    footer: mergeSection(EN_DICTIONARY.footer, localized.footer),
    a11y: mergeSection(EN_DICTIONARY.a11y, localized.a11y),
    placeholders: mergeSection(
      EN_DICTIONARY.placeholders,
      localized.placeholders
    ),
    notFound: mergeSection(EN_DICTIONARY.notFound, localized.notFound),
    landing: mergeSection(EN_DICTIONARY.landing, localized.landing),
    pages: mergeSection(EN_DICTIONARY.pages, localized.pages),
    blog: mergeSection(EN_DICTIONARY.blog, localized.blog),
  };
}

export function resolveLocalizedText(
  map: Partial<Record<Locale, string>>,
  locale: Locale
): string {
  const candidate = map[locale]?.trim();
  if (candidate) return candidate;
  return map[DEFAULT_LOCALE]?.trim() ?? "";
}
