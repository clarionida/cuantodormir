// ─────────────────────────────────────────────────────────────────────────────
//  CONFIGURACIÓN DE cuánto dormir
//  Datos del sitio en un solo lugar: dominio, enlaces, redes, parámetros de
//  la calculadora, verificación de buscadores, IndexNow y analítica.
//  Lo leen las plantillas, el núcleo de cálculo y los scripts de compilación.
// ─────────────────────────────────────────────────────────────────────────────

export const sitio = {
  // Dominio principal, sin barra al final. www.cuantodormir.com redirige aquí.
  dominio: 'https://cuantodormir.com',

  // Nombre de la marca. Siempre en minúsculas y con tilde. No se traduce.
  marca: 'cuánto dormir',

  // Quién hace el sitio (aparece en el pie, en "Acerca" y como autora).
  autora: 'Clariónida',

  // ── Enlaces ────────────────────────────────────────────────────────────────
  enlaces: {
    // Página con todos los enlaces y redes de Clariónida.
    // Siempre visible en el pie y en "Acerca".
    todos: 'https://clarionida.com/enlaces/',

    // Enlace de donación de Stripe ("Invitar un té").
    donacion: 'https://donate.stripe.com/bJeeVfgHU7Npa1A59ocAo00',
  },

  // ── Redes opcionales ───────────────────────────────────────────────────────
  // URL completa de cada perfil. Las vacías ('') no se muestran.
  // Aparecen en el pie en este orden, con íconos de simple-icons.
  redes: {
    instagram: 'https://www.instagram.com/clarionida/',
    tiktok: 'https://www.tiktok.com/@clarionida?lang=es',
    youtube: 'https://www.youtube.com/@clarionida',
    x: 'https://x.com/clarionida',
    threads: '',
    bluesky: '',
    facebook: 'https://www.facebook.com/clarionida',
    pinterest: '',
    spotify: '',
  },

  // ── Calculadora ────────────────────────────────────────────────────────────
  calculadora: {
    // Duración de un ciclo de sueño, en minutos (promedio usado por defecto).
    cicloMin: 90,

    // Límites del enlace "Ajustar mi ciclo" (en minutos).
    cicloMinimo: 80,
    cicloMaximo: 110,

    // Duraciones de siesta, en minutos. La última (90) es un ciclo completo.
    siestasMin: [10, 18, 25, 90],

    // Cuántos ciclos se calculan en las pestañas de noche (de 1 a 6).
    ciclosMaximos: 6,

    // A partir de cuántos ciclos una opción lleva la etiqueta "Recomendado".
    ciclosRecomendados: 5,

    // Valores por defecto.
    despertarPorDefecto: '08:00', // 8:00 a. m. (formato de 24 horas: HH:MM)
    acostarsePorDefecto: '22:00', // 10:00 p. m.
    latenciaPorDefecto: 15, // minutos que se tarda en dormirse
    latenciaMinima: 1,
    latenciaMaxima: 120,

    // Minutos tras los cuales aparece "Recalcular con la hora de ahora".
    minutosParaRecalcular: 5,
  },

  // ── Invitación ocasional a donar ───────────────────────────────────────────
  // Una tarjeta tranquila al final de los resultados (nunca una ventana
  // emergente). El conteo se guarda solo en el dispositivo de cada persona.
  donacion: {
    // Se muestra a partir de este número de cálculos (botón "Calcular").
    calculosAntesDeInvitar: 10,
    // Solo de día, en la hora local del dispositivo: [desde, hasta).
    horaDesde: 8,
    horaHasta: 21,
    // Días mínimos entre una invitación y la siguiente.
    diasEntreInvitaciones: 90,
  },

  // ── Verificación de buscadores ─────────────────────────────────────────────
  // Solo el valor del atributo content de cada meta etiqueta; vacío = sin etiqueta.
  verificacion: {
    // Google Search Console → método "Etiqueta HTML".
    google: '',
    // Bing Webmaster Tools → método "Meta tag" (msvalidate.01).
    bing: '',
  },

  // ── IndexNow (avisa a Bing de cada cambio) ─────────────────────────────────
  // La clave es pública por diseño; su archivo está en public/<clave>.txt.
  // Con activo: true, el flujo de despliegue envía las URL del sitemap a
  // IndexNow después de cada publicación (scripts/indexnow.mjs).
  indexNow: {
    activo: true,
    clave: '6ce26cb303bfb8f7252c1bf1a2edab5f',
  },

  // ── Analítica opcional ──────────────────────────────────────────────────────
  // Ninguna de estas opciones usa cookies.
  //  · Cloudflare Web Analytics: proveedor 'cloudflare' + cloudflareToken.
  //  · GoatCounter: proveedor 'goatcounter' + goatcounterCodigo
  //    (el subdominio de <codigo>.goatcounter.com).
  // null = no se carga ningún script de medición.
  analitica: {
    proveedor: 'cloudflare' as null | 'cloudflare' | 'goatcounter',
    cloudflareToken: 'ddada69e7fb44764b10f1cc5ec3e7abd',
    goatcounterCodigo: '',
  },

  // Colores de la marca (iguales a las variables CSS).
  colores: {
    fondo: '#0F1915',
    acento: '#E2D86C',
  },
} as const;

export type Sitio = typeof sitio;
