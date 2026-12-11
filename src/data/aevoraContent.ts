import type { ContactRequestPayload, SiteContent } from '../types/aevora';

export const WHATSAPP_BASE_NUMBER = '244926537616';

export function buildWhatsAppUrl(message: string, phoneNumber = WHATSAPP_BASE_NUMBER): string {
  const cleanNumber = phoneNumber.replace(/[^\d]/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function formatContactRequestForWhatsApp(payload: ContactRequestPayload): string {
  const lines = [
    'Olá, equipa AEVORA! Gostaria de solicitar uma proposta.',
    '',
    `*Nome completo:* ${payload.fullName.trim()}`,
    `*Empresa:* ${payload.companyName.trim()}`,
    `*Telefone:* ${payload.phone.trim()}`,
    payload.email?.trim() ? `*E-mail:* ${payload.email.trim()}` : null,
    `*Serviço pretendido:* ${payload.service}`,
    `*Descrição da necessidade:* ${payload.needDescription.trim()}`,
  ].filter(Boolean);

  return lines.join('\n');
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brandName: 'AEVORA',
  brandSignature: 'Soluções Empresariais • Tecnologia • Inovação',
  slogan: 'Transformamos desafios em oportunidades de crescimento.',
  heroTitle: 'Transformamos desafios empresariais em oportunidades de crescimento.',
  heroSubtitle:
    'Da estratégia à execução, ajudamos empresas e profissionais a crescer através de tecnologia, inovação, marketing, desenvolvimento comercial e soluções inteligentes.',
  aboutTitle: 'Mais do que prestar serviços, criamos soluções.',
  aboutParagraphs: [
    'A AEVORA nasceu com o propósito de ajudar empresas e profissionais a identificar oportunidades, resolver desafios e alcançar novos níveis de desenvolvimento.',
    'Combinamos visão estratégica, tecnologia, criatividade e inteligência artificial para desenvolver soluções adaptadas às necessidades de cada cliente.',
    'Acreditamos que cada desafio representa uma oportunidade para inovar, melhorar e crescer.',
  ],
  mission:
    'Ajudar empresas, empreendedores e profissionais a superar desafios, melhorar processos, conquistar oportunidades e alcançar melhores resultados através de soluções estratégicas e tecnológicas.',
  vision:
    'Ser uma referência em soluções empresariais e transformação digital em Angola, expandindo progressivamente a sua atuação para África e mercados internacionais.',
  values: [
    'Inovação',
    'Compromisso',
    'Integridade',
    'Excelência',
    'Estratégia',
    'Orientação para resultados',
    'Desenvolvimento contínuo',
  ],
  pillars: [
    {
      number: '01',
      title: 'Estratégia Empresarial',
      description:
        'Análise estruturada de desafios organizacionais, posicionamento competitivo e definição de rotas claras de expansão.',
    },
    {
      number: '02',
      title: 'Tecnologia e Inovação',
      description:
        'Implementação de plataformas digitais, automação inteligente e ferramentas modernas que elevam a eficiência operacional.',
    },
    {
      number: '03',
      title: 'Desenvolvimento e Crescimento',
      description:
        'Estruturação comercial, fortalecimento da marca e capacitação humana orientados para resultados consistentes.',
    },
  ],
  servicesTitle: 'Soluções integradas para diferentes desafios.',
  servicesSubtitle:
    'Cada empresa tem necessidades diferentes. Por isso, desenvolvemos soluções que respondem aos seus objetivos.',
  services: [
    {
      id: 'marketing-digital',
      number: '01',
      title: 'Marketing Digital e Gestão de Redes Sociais',
      category: 'marketing',
      iconName: 'Megaphone',
      description:
        'Gestão estratégica da presença digital das empresas, criação de conteúdos, planeamento editorial e comunicação orientada para resultados.',
      benefits: [
        'Maior visibilidade da marca.',
        'Comunicação profissional.',
        'Relacionamento com potenciais clientes.',
        'Fortalecimento da presença digital.',
      ],
      whatsappMessage:
        'Olá, equipa AEVORA! Gostaria de solicitar informações sobre o serviço de Marketing Digital e Gestão de Redes Sociais.',
    },
    {
      id: 'websites-plataformas',
      number: '02',
      title: 'Desenvolvimento de Websites e Plataformas',
      category: 'technology',
      iconName: 'Globe',
      description:
        'Desenvolvimento de websites institucionais, páginas comerciais, plataformas digitais e soluções web adaptadas às necessidades do negócio.',
      benefits: [
        'Presença digital profissional.',
        'Maior credibilidade.',
        'Apresentação dos produtos e serviços.',
        'Facilitação do contacto com clientes.',
      ],
      whatsappMessage:
        'Olá, equipa AEVORA! Gostaria de solicitar uma proposta para Desenvolvimento de Websites e Plataformas.',
    },
    {
      id: 'ia-automacao',
      number: '03',
      title: 'Inteligência Artificial e Automação',
      category: 'technology',
      iconName: 'Cpu',
      description:
        'Implementação de soluções inteligentes para automatizar processos, melhorar o atendimento e reduzir tarefas repetitivas.',
      benefits: [
        'Otimização de processos.',
        'Atendimento automatizado.',
        'Melhor organização operacional.',
        'Maior eficiência.',
      ],
      whatsappMessage:
        'Olá, equipa AEVORA! Tenho interesse em implementar soluções de Inteligência Artificial e Automação na minha empresa.',
    },
    {
      id: 'desenvolvimento-comercial',
      number: '04',
      title: 'Desenvolvimento Comercial e Prospecção de Clientes',
      category: 'strategy',
      iconName: 'TrendingUp',
      description:
        'Apoio estratégico à criação e desenvolvimento de oportunidades comerciais, identificação de potenciais clientes, prospecção e estruturação de processos de vendas.',
      benefits: [
        'Identificação de oportunidades.',
        'Expansão da carteira de potenciais clientes.',
        'Organização comercial.',
        'Melhoria do processo de aquisição de clientes.',
      ],
      whatsappMessage:
        'Olá, equipa AEVORA! Gostaria de saber mais sobre Desenvolvimento Comercial e Prospecção de Clientes.',
    },
    {
      id: 'recursos-humanos',
      number: '05',
      title: 'Recursos Humanos e Recrutamento',
      category: 'people',
      iconName: 'Users',
      description:
        'Apoio às empresas em processos de recrutamento, seleção, organização administrativa e gestão de recursos humanos.',
      benefits: [
        'Melhor organização dos processos de RH.',
        'Apoio na identificação de talentos.',
        'Estruturação de processos de recrutamento.',
        'Apoio administrativo.',
      ],
      whatsappMessage:
        'Olá, equipa AEVORA! Preciso de apoio em Recursos Humanos e Recrutamento para a minha organização.',
    },
    {
      id: 'design-branding',
      number: '06',
      title: 'Design Gráfico e Branding',
      category: 'marketing',
      iconName: 'Palette',
      description:
        'Desenvolvimento de identidade visual, materiais institucionais e comunicação gráfica para fortalecer a imagem das marcas.',
      benefits: [
        'Identidade visual profissional.',
        'Maior consistência da marca.',
        'Comunicação visual estratégica.',
      ],
      whatsappMessage:
        'Olá, equipa AEVORA! Gostaria de solicitar o serviço de Design Gráfico e Branding.',
    },
    {
      id: 'publicidade-trafego',
      number: '07',
      title: 'Publicidade e Tráfego Pago',
      category: 'marketing',
      iconName: 'Target',
      description:
        'Planeamento e gestão de campanhas publicitárias digitais para aumentar a visibilidade e gerar oportunidades comerciais.',
      benefits: [
        'Divulgação segmentada.',
        'Maior alcance.',
        'Geração de potenciais clientes.',
        'Acompanhamento de campanhas.',
      ],
      whatsappMessage:
        'Olá, equipa AEVORA! Gostaria de planear campanhas de Publicidade e Tráfego Pago.',
    },
    {
      id: 'consultoria-empresarial',
      number: '08',
      title: 'Consultoria Empresarial e Estratégia',
      category: 'strategy',
      iconName: 'Briefcase',
      description:
        'Apoio na análise de desafios empresariais, definição de prioridades e desenvolvimento de estratégias de crescimento.',
      benefits: [
        'Identificação de oportunidades.',
        'Melhor organização.',
        'Apoio à tomada de decisões.',
        'Planeamento estratégico.',
      ],
      whatsappMessage:
        'Olá, equipa AEVORA! Gostaria de agendar uma conversa sobre Consultoria Empresarial e Estratégia.',
    },
    {
      id: 'producao-audiovisual',
      number: '09',
      title: 'Produção Audiovisual',
      category: 'marketing',
      iconName: 'Video',
      description:
        'Criação de conteúdos audiovisuais institucionais, promocionais e comerciais para fortalecer a comunicação das marcas.',
      benefits: [
        'Vídeos institucionais.',
        'Conteúdos promocionais.',
        'Comunicação mais envolvente.',
        'Fortalecimento da presença digital.',
      ],
      whatsappMessage:
        'Olá, equipa AEVORA! Tenho interesse no serviço de Produção Audiovisual para a minha marca.',
    },
    {
      id: 'solucoes-administrativas',
      number: '10',
      title: 'Soluções Administrativas e Digitais',
      category: 'people',
      iconName: 'FolderKanban',
      description:
        'Apoio à organização documental, processos administrativos e implementação de ferramentas digitais para melhorar o funcionamento das empresas.',
      benefits: [
        'Melhor organização.',
        'Digitalização de processos.',
        'Maior eficiência administrativa.',
      ],
      whatsappMessage:
        'Olá, equipa AEVORA! Gostaria de conhecer as Soluções Administrativas e Digitais.',
    },
  ],
  processTitle: 'Da necessidade à solução. Da estratégia aos resultados.',
  processSteps: [
    {
      number: '01',
      title: 'Diagnóstico',
      description: 'Compreendemos a realidade, os desafios e os objetivos do cliente.',
    },
    {
      number: '02',
      title: 'Estratégia',
      description: 'Desenvolvemos uma solução adaptada às necessidades identificadas.',
    },
    {
      number: '03',
      title: 'Implementação',
      description: 'Executamos as ações e implementamos as soluções acordadas.',
    },
    {
      number: '04',
      title: 'Acompanhamento',
      description: 'Acompanhamos a evolução e avaliamos os resultados do trabalho realizado.',
    },
  ],
  jobsBadge: 'AEVORA Jobs',
  jobsTitle: 'O seu talento merece ser visto.',
  jobsSubtitle: 'Reposicionamento Profissional Estratégico.',
  jobsDescription:
    'Ajudamos candidatos a apresentar o seu potencial de forma mais clara, competitiva e alinhada às exigências do mercado de trabalho.',
  jobsServices: [
    'Análise estratégica do currículo.',
    'Reestruturação e valorização profissional do CV.',
    'Identificação de competências e palavras-chave relevantes.',
    'Orientação para candidaturas.',
    'Estratégia de posicionamento profissional.',
    'Apoio na preparação do perfil profissional.',
  ],
  jobsCtaLabel: 'Quero valorizar o meu CV',
  jobsNotice:
    'A AEVORA Jobs presta serviços de reposicionamento e apoio profissional. Não garante contratação ou colocação no mercado de trabalho.',
  whyTitle: 'Uma abordagem estratégica. Soluções orientadas para resultados.',
  whyDifferentiators: [
    'Visão integrada de negócio.',
    'Soluções adaptadas a cada cliente.',
    'Integração de tecnologia e inteligência artificial.',
    'Abordagem estratégica e consultiva.',
    'Foco na resolução de problemas.',
    'Acompanhamento profissional.',
  ],
  ctaTitle: 'O próximo passo do crescimento da sua empresa pode começar aqui.',
  ctaDescription:
    'Conte-nos o seu desafio. Vamos identificar oportunidades e apresentar uma solução adequada à realidade do seu negócio.',
  ctaButtonLabel: 'Solicitar proposta',
  contactFormTitle: 'Vamos conversar sobre o seu projecto.',
  testimonials: [],
  contact: {
    location: 'Luanda, Angola',
    phoneDisplay: '+244 926 537 616',
    phoneHref: 'tel:+244926537616',
    whatsappNumber: '244926537616',
    whatsappUrl: 'https://wa.me/244926537616',
    instagramUrl: 'https://www.instagram.com/aevora.ao/',
    facebookUrl: 'https://www.facebook.com/profile.php?id=61597615072805',
    linkedinUrl: '',
    youtubeUrl: '',
    institutionalEmail: 'aevora.jobs.office@gmail.com',
  },
  bankInfo: {
    sectionTitle: 'PAGAMENTOS AEVORA',
    sectionSubtitle:
      'Facilitamos o processo de pagamento dos nossos serviços através de transferência bancária.',
    bankName: 'BIC',
    accountHolder: 'Angelo Pingui',
    ibanRaw: 'AO06005100008523190510191',
    ibanFormatted: 'AO06.0051.0000.8523.1905.1019.1',
    currencyNote: 'AOA — Kwanza, sujeita à confirmação da moeda acordada com o cliente.',
    instructions: [
      'Solicitar uma proposta à AEVORA.',
      'Receber o orçamento e as condições comerciais.',
      'Efectuar a transferência para a conta indicada.',
      'Enviar o comprovativo pelo WhatsApp.',
      'Aguardar a confirmação do pagamento pela AEVORA.',
    ],
    receiptWhatsappText: 'Ola AEVORA! Segue o comprovativo da minha transferencia.',
  },
  media: {
    logoUrl: null,
    heroImageUrl: '/src/assets/images/aevora_hero_executive_1796951423124.jpg',
    aboutImageUrl: '/src/assets/images/aevora_about_strategy_1796951424036.jpg',
    jobsImageUrl: '/src/assets/images/aevora_jobs_career_1796951426756.jpg',
    techImageUrl: '/src/assets/images/aevora_tech_innovation_1796951424181.jpg',
  },
  seo: {
    title: 'AEVORA — Soluções Empresariais • Tecnologia • Inovação',
    description:
      'Sediada em Luanda, Angola, a AEVORA transforma desafios empresariais em oportunidades de crescimento através de estratégia, tecnologia, marketing e inovação.',
    keywords:
      'AEVORA, Luanda, Angola, consultoria empresarial, tecnologia, inteligência artificial, marketing digital, AEVORA Jobs, reposicionamento profissional',
  },
  legal: {
    privacyPolicy: [
      'A AEVORA (Luanda, Angola) respeita a privacidade de todos os clientes, candidatos, parceiros e visitantes da sua plataforma institucional.',
      '1. Recolha e finalidade: Os dados pessoais, profissionais ou empresariais submetidos nos formulários de contacto, entrevista AEVORA Jobs ou diagnóstico empresarial destinam-se exclusivamente à análise solicitada, preparação de propostas comerciais ou reposicionamento profissional.',
      '2. Proteção e acesso restrito: Documentos confidenciais (CVs, certificados e propostas) são armazenados em área privada com acesso exclusivo para gestores e consultores autenticados.',
      '3. Direitos do titular: Pode solicitar acesso, retificação ou eliminação definitiva dos seus dados através do e-mail aevora.jobs.office@gmail.com ou WhatsApp +244 926 537 616.',
    ],
    termsAndConditions: [
      'A utilização desta plataforma institucional implica a aceitação dos presentes Termos e Condições da AEVORA — Soluções Empresariais • Tecnologia • Inovação.',
      '1. Âmbito dos serviços: Todas as propostas comerciais e diagnósticos são analisados pela equipa AEVORA antes da formalização contratual.',
      '2. AEVORA Jobs: A divisão AEVORA Jobs presta serviços de reposicionamento e apoio profissional estratégico. Não garante contratação ou colocação no mercado de trabalho.',
      '3. Propriedade intelectual: A marca AEVORA, o logótipo oficial, textos, metodologias e materiais visuais encontram-se protegidos por direitos reservados.',
    ],
    dataRetentionPolicy:
      'Os dados e documentos enviados permanecem conservados apenas pelo período estritamente necessário à prestação do serviço solicitado ou até pedido de eliminação pelo titular.',
  },
  diagnosticSettings: {
    enableInvestmentRange: true,
    investmentRanges: [
      'A definir após diagnóstico',
      'Até 500.000 AOA',
      '500.000 AOA – 1.500.000 AOA',
      '1.500.000 AOA – 5.000.000 AOA',
      'Acima de 5.000.000 AOA',
    ],
  },
};
