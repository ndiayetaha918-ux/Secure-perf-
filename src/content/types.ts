export type Lang = 'fr' | 'en'

export type MetierKey = 'conseil' | 'formation' | 'recherche'

export interface Service {
  code: string
  title: string
  audience: string
  duration: string
  deliverables: string
}

export interface Practice {
  code: string
  name: string
  summary: string
  services: Service[]
  note?: string
}

export interface Founder {
  slug: string
  name: string
  role: string
  initials: string
  /** Path under /public, e.g. "founders/mody-ndiaye.jpg". Empty until the client supplies portraits. */
  photo?: string
  summary?: string
  career?: string[]
  expertise?: string[]
  qualifications?: string[]
  languages?: string
}

export interface Dict {
  lang: Lang
  meta: {
    skip: string
    switchLabel: string
    otherLang: Lang
    otherLangShort: string
    otherLangName: string
  }
  nav: {
    items: { id: string; label: string }[]
    homeLabel: string
    extraLabels: Record<string, string>
    cta: string
    menu: string
    close: string
    top: string
    home: string
  }
  hero: {
    h1: string
    lead: string
    ctaSecondary: string
    tagline: string
  }
  cabinet: {
    statement: string
    body: string
    mission: { label: string; text: string }
    vision: { label: string; text: string }
    valuesTitle: string
    values: { name: string; text: string }[]
  }
  metiers: {
    title: string
    intro: string
    servicesLabel: string
    toggleOpen: string
    toggleClose: string
    link: string
    items: {
      key: MetierKey
      title: string
      short: string
      text: string
      points: string[]
      services: { code: string; label: string }[]
      practice: string
    }[]
  }
  catalogue: {
    title: string
    intro: string
    labels: {
      audience: string
      duration: string
      deliverables: string
      practices: string
      /** Steps of the guided reading: practice, service, detail. */
      steps: [string, string, string]
      /** "{n} prestations" */
      count: string
      back: string
      modules: string
    }
    practices: Practice[]
    modulesTitle: string
    modulesNote: string
    modules: { title: string; duration: string; audience: string }[]
  }
  offers: {
    title: string
    intro: string
    note: string
    kinds: { pack: string; formule: string }
    duration: string
    controls: { region: string; prev: string; next: string; slide: string; goTo: string }
    packs: { name: string; content: string; duration: string }[]
    formules: { name: string; text: string }[]
  }
  clients: {
    title: string
    groups: { name: string; text: string }[]
  }
  method: {
    title: string
    intro: string
    steps: { name: string; text: string }[]
    standardsTitle: string
    standards: { name: string; text: string }[]
  }
  founders: {
    title: string
    intro: string
    labels: {
      career: string
      expertise: string
      qualifications: string
      languages: string
      open: string
      close: string
      pending: string
    }
    people: Founder[]
    network: { title: string; text: string }
  }
  commitments: {
    title: string
    items: { name: string; text: string }[]
    notTitle: string
    notItems: string[]
    notNote: string
  }
  contact: {
    title: string
    lead: string
    fields: {
      name: string
      organisation: string
      role: string
      email: string
      need: string
      needs: string[]
      message: string
      optional: string
    }
    submit: string
    errors: { required: string; email: string }
    sending: string
    sent: string
    failed: string
    failedMail: string
    mailSubject: string
    details: { place: string; placeValue: string; email: string; languages: string; languagesValue: string; delay: string; delayValue: string }
  }
  footer: {
    perimeter: string
    rights: string
    back: string
  }
}
