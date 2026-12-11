import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_SITE_CONTENT } from './data/aevoraContent';
import {
  fetchCampaigns,
  fetchMediaAssets,
  fetchSiteConfigFromSupabase,
} from './lib/supabase';
import type { CampaignItem, MediaAsset, SiteContent } from './types/aevora';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { ProcessSection } from './components/ProcessSection';
import { AevoraJobsSection } from './components/AevoraJobsSection';
import { WhyAevoraSection } from './components/WhyAevoraSection';
import { CommercialCtaSection } from './components/CommercialCtaSection';
import { PaymentsSection } from './components/PaymentsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { LegalModal } from './components/LegalModal';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import { AdminPortal } from './components/AdminPortal';
import { InterviewRoomPage } from './components/InterviewRoomPage';
import { BusinessDiagnosticPage } from './components/BusinessDiagnosticPage';
import { CampaignBanner } from './components/CampaignBanner';
import { MediaShowcaseSection } from './components/MediaShowcaseSection';

const SECTION_IDS = [
  'inicio',
  'sobre',
  'servicos',
  'processo',
  'aevora-jobs',
  'pagamentos',
  'contactos',
];

type AppRoute = 'home' | 'admin' | 'interview' | 'diagnostic';

function resolveRouteFromLocation(): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/admin' || window.location.hash === '#admin') {
    return 'admin';
  }
  if (path === '/aevora-jobs/entrevista') {
    return 'interview';
  }
  if (path === '/diagnostico-empresarial') {
    return 'diagnostic';
  }
  return 'home';
}

export default function App() {
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [activeCampaigns, setActiveCampaigns] = useState<CampaignItem[]>([]);
  const [activeSection, setActiveSection] = useState<string>('inicio');
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | 'retention' | null>(null);
  const [route, setRoute] = useState<AppRoute>(resolveRouteFromLocation);

  const loadPublicDynamicData = useCallback(async () => {
    const [remoteConfig, publishedAssets, scheduledCampaigns] = await Promise.all([
      fetchSiteConfigFromSupabase(),
      fetchMediaAssets(true),
      fetchCampaigns(true),
    ]);

    if (remoteConfig) {
      setSiteContent((prev) => ({
        ...prev,
        ...remoteConfig,
        contact: { ...prev.contact, ...(remoteConfig.contact || {}) },
        bankInfo: { ...prev.bankInfo, ...(remoteConfig.bankInfo || {}) },
        media: { ...prev.media, ...(remoteConfig.media || {}) },
        seo: { ...prev.seo, ...(remoteConfig.seo || {}) },
        legal: { ...prev.legal, ...(remoteConfig.legal || {}) },
        diagnosticSettings: {
          ...prev.diagnosticSettings,
          ...(remoteConfig.diagnosticSettings || {}),
        },
      }));
    }

    setMediaAssets(publishedAssets);
    setActiveCampaigns(scheduledCampaigns);
  }, []);

  useEffect(() => {
    loadPublicDynamicData();
  }, [loadPublicDynamicData]);

  // Sincronização dinâmica de SEO
  useEffect(() => {
    if (siteContent.seo?.title) {
      document.title = siteContent.seo.title;
    }
    if (siteContent.seo?.description) {
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta) {
        descMeta.setAttribute('content', siteContent.seo.description);
      }
    }
  }, [siteContent.seo]);

  useEffect(() => {
    const syncRoute = () => setRoute(resolveRouteFromLocation());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (route !== 'home') return;

    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current = 'inicio';

      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [route]);

  const navigateToPath = useCallback(
    (path: string) => {
      const normalized = path.startsWith('/') ? path : `/${path}`;
      if (window.location.pathname !== normalized || window.location.hash) {
        window.history.pushState({}, '', normalized);
      }
      setRoute(resolveRouteFromLocation());
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (normalized === '/') {
        loadPublicDynamicData();
      }
    },
    [loadPublicDynamicData]
  );

  const handleSelectServiceForForm = (serviceTitle: string) => {
    setPreselectedService(serviceTitle);
    const contactEl = document.getElementById('contactos');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (route === 'admin') {
    return (
      <AdminPortal
        siteContent={siteContent}
        onUpdateSiteContent={setSiteContent}
        onBackToSite={() => navigateToPath('/')}
      />
    );
  }

  if (route === 'interview') {
    return (
      <InterviewRoomPage
        logoUrl={siteContent.media.logoUrl}
        jobsNotice={siteContent.jobsNotice}
        onBackToSite={() => navigateToPath('/')}
      />
    );
  }

  if (route === 'diagnostic') {
    return (
      <BusinessDiagnosticPage
        logoUrl={siteContent.media.logoUrl}
        services={siteContent.services}
        diagnosticSettings={siteContent.diagnosticSettings}
        onBackToSite={() => navigateToPath('/')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Header
        logoUrl={siteContent.media.logoUrl}
        activeSection={activeSection}
        whatsappNumber={siteContent.contact.whatsappNumber}
        onNavigate={(id) => setActiveSection(id)}
      />

      <main className="flex-1">
        <HeroSection
          title={siteContent.heroTitle}
          subtitle={siteContent.heroSubtitle}
          signature={siteContent.brandSignature}
          location={siteContent.contact.location}
          heroImageUrl={siteContent.media.heroImageUrl}
          whatsappNumber={siteContent.contact.whatsappNumber}
        />

        <CampaignBanner
          campaigns={activeCampaigns}
          placement="hero"
          variant="dark"
          onNavigatePath={navigateToPath}
        />

        <AboutSection
          title={siteContent.aboutTitle}
          paragraphs={siteContent.aboutParagraphs}
          mission={siteContent.mission}
          vision={siteContent.vision}
          values={siteContent.values}
          pillars={siteContent.pillars}
          aboutImageUrl={siteContent.media.aboutImageUrl}
        />

        <ServicesSection
          title={siteContent.servicesTitle}
          subtitle={siteContent.servicesSubtitle}
          services={siteContent.services}
          whatsappNumber={siteContent.contact.whatsappNumber}
          techImageUrl={siteContent.media.techImageUrl}
          onSelectServiceForForm={handleSelectServiceForForm}
        />

        <CampaignBanner
          campaigns={activeCampaigns}
          placement="services"
          variant="light"
          onNavigatePath={navigateToPath}
        />

        <ProcessSection
          title={siteContent.processTitle}
          steps={siteContent.processSteps}
        />

        <AevoraJobsSection
          badge={siteContent.jobsBadge}
          title={siteContent.jobsTitle}
          subtitle={siteContent.jobsSubtitle}
          description={siteContent.jobsDescription}
          services={siteContent.jobsServices}
          ctaLabel={siteContent.jobsCtaLabel}
          notice={siteContent.jobsNotice}
          jobsImageUrl={siteContent.media.jobsImageUrl}
          whatsappNumber={siteContent.contact.whatsappNumber}
          onOpenInterview={() => navigateToPath('/aevora-jobs/entrevista')}
        />

        <CampaignBanner
          campaigns={activeCampaigns}
          placement="aevora_jobs"
          variant="dark"
          onNavigatePath={navigateToPath}
        />

        <WhyAevoraSection
          title={siteContent.whyTitle}
          differentiators={siteContent.whyDifferentiators}
          testimonials={siteContent.testimonials}
        />

        <MediaShowcaseSection assets={mediaAssets} />

        <CampaignBanner
          campaigns={activeCampaigns}
          placement="promotional"
          variant="light"
          onNavigatePath={navigateToPath}
        />

        <CommercialCtaSection
          title={siteContent.ctaTitle}
          description={siteContent.ctaDescription}
          buttonLabel={siteContent.ctaButtonLabel}
          whatsappNumber={siteContent.contact.whatsappNumber}
          onOpenDiagnostic={() => navigateToPath('/diagnostico-empresarial')}
        />

        <CampaignBanner
          campaigns={activeCampaigns}
          placement="diagnostic"
          variant="dark"
          onNavigatePath={navigateToPath}
        />

        <PaymentsSection
          bankInfo={siteContent.bankInfo}
          whatsappNumber={siteContent.contact.whatsappNumber}
        />

        <ContactSection
          title={siteContent.contactFormTitle}
          services={siteContent.services}
          contact={siteContent.contact}
          preselectedService={preselectedService}
          onOpenDiagnostic={() => navigateToPath('/diagnostico-empresarial')}
        />
      </main>

      <Footer
        brandSignature={siteContent.brandSignature}
        logoUrl={siteContent.media.logoUrl}
        contact={siteContent.contact}
        onOpenLegal={(doc) => setLegalDoc(doc)}
        onOpenAdmin={() => navigateToPath('/admin')}
        onNavigatePath={navigateToPath}
      />

      <WhatsAppFloatingButton whatsappNumber={siteContent.contact.whatsappNumber} />

      <LegalModal
        doc={legalDoc}
        legal={siteContent.legal}
        onClose={() => setLegalDoc(null)}
      />
    </div>
  );
}
