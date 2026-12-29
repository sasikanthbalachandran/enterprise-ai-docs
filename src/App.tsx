import { BusinessValuePage } from './pages/BusinessValue';
import { Layout } from './components/Layout';
import {
  ArchitecturePage,
  ServiceDetailPage,
  ServicesIndexPage,
} from './pages/ArchitectureAndServices';
import {
  DeploymentPage,
  GlossaryPage,
  ObservabilityPage,
  RoadmapPage,
  SecurityPage,
  TechnologyPage,
  ValidationPage,
} from './pages/EngineeringPages';
import { SelfWalkthroughPage, FlowsPage } from './pages/FlowsAndDemo';
import { GuardrailsPage } from './pages/GuardrailsPage';
import { HomePage } from './pages/HomeAndOverview';
import { useHashRoute } from './router';
import { LogIntelligencePage, ProactiveIntelligencePage } from './pages/IntelligencePages';

export function App() {
  const { path, query } = useHashRoute();

  let page;
  if (path === '/' || path === '/overview') {
    page = <HomePage />;
  } else if (path === '/value') {
    page = <BusinessValuePage />;
  } else if (path === '/intelligence') {
    page = <ProactiveIntelligencePage />;
  } else if (path === '/log-intelligence') {
    page = <LogIntelligencePage />;
  } else if (path === '/architecture') {
    page = <ArchitecturePage />;
  } else if (path === '/services') {
    page = <ServicesIndexPage />;
  } else if (path.startsWith('/services/')) {
    const id = path.replace('/services/', '');
    page = <ServiceDetailPage serviceId={id} />;
  } else if (path === '/flows') {
    page = <FlowsPage initialFlowId={query.get('flow') || undefined} />;
  } else if (path === '/technology') {
    page = <TechnologyPage />;
  } else if (path === '/security') {
    page = <SecurityPage />;
  } else if (path === '/guardrails') {
    page = <GuardrailsPage />;
  } else if (path === '/observability') {
    page = <ObservabilityPage />;
  } else if (path === '/deployment') {
    page = <DeploymentPage />;
  } else if (path === '/walkthrough' || path === '/demo') {
    page = <SelfWalkthroughPage initialStep={query.get('step')} initialTrack={query.get('track')} />;
  } else if (path === '/validation') {
    page = <ValidationPage />;
  } else if (path === '/roadmap') {
    page = <RoadmapPage />;
  } else if (path === '/glossary') {
    page = <GlossaryPage key={query.get('search') || ''} initialSearch={query.get('search') || ''} />;
  } else {
    page = <div className="page-container"><div className="page-header"><div className="page-kicker">404</div><h1>Page not found</h1><p>This documentation page does not exist.</p></div><a className="btn btn-primary" href="#/">Return home</a></div>;
  }

  return <Layout currentPath={path === '/overview' ? '/' : path === '/demo' ? '/walkthrough' : path}>{page}</Layout>;
}

export default App;
