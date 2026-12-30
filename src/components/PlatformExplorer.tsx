import { useState } from 'react';
import { ArrowRight, Cloud, Database, Layers, PanelsTopLeft, Server } from 'lucide-react';
import { DocIcon } from './DocumentationUI';
import { hrefFor } from '../router';
import './platform.css';

const groups = [
  { title: 'Business sources', icon: Layers, tone: 'teal', route: '/roadmap',
    summary: 'Find the records behind an answer.',
    tools: [
      ['ServiceNow and Jira', 'Configured for selected records. Access depends on the reader’s permissions.'],
      ['Confluence and SharePoint', 'Knowledge pages and files still need connector and access checks.'],
      ['Documents and OCR', 'Extracting text from files and scanned pages still needs testing.'],
    ] },
  { title: 'AWS cloud', icon: Cloud, tone: 'amber', route: '/deployment',
    summary: 'Route requests and run background work.',
    tools: [
      ['CloudFront and ALB', 'Deliver the site and direct requests to the application.'],
      ['ECS Fargate and SQS', 'Run containers and queue work for background processing.'],
      ['DynamoDB and EFS', 'Store operational records and share files between services.'],
      ['CloudWatch', 'Collect logs for troubleshooting.'],
    ] },
  { title: 'AI and data', icon: Database, tone: 'violet', route: '/technology',
    summary: 'Search records and draft explanations.',
    tools: [
      ['PostgreSQL and pgvector', 'Store searchable content and find similar passages.'],
      ['BGE-small', 'Represent text as numbers so related passages can be compared.'],
      ['Amazon Bedrock', 'Run the AI model on selected evidence.'],
      ['LangGraph and DSPy', 'Coordinate drafting and review in selected answer workflows.'],
    ] },
  { title: 'Identity and workspace', icon: PanelsTopLeft, tone: 'blue', route: '/security',
    summary: 'Control access and present results.',
    tools: [
      ['ZITADEL', 'Verify who is signing in.'],
      ['Central access control (ACL)', 'Check which records and fields the reader may see.'],
      ['React 19 and ECharts', 'Display answers, record views and interactive charts.'],
      ['FastAPI', 'Connect the workspace to backend services.'],
    ] },
];

export function PlatformExplorer() {
  const [selected, choose] = useState(1);
  const group = groups[selected];
  return <section className="platform">
    <div className="platform-picker">
      <h3>Tools and cloud platform</h3>
      <p>Select a group to see what each tool does.</p>
      <div role="group" aria-label="Technology groups">
        {groups.map((item, i) => <button key={item.title} type="button" aria-pressed={selected === i}
          aria-controls="platform-tools" onClick={() => choose(i)}>
          <strong className="inline-title"><DocIcon icon={item.icon} tone={item.tone} />{item.title}</strong>
          <span>{item.summary}</span>
        </button>)}
      </div>
    </div>
    <div id="platform-tools" aria-live="polite">
      <h3>{group.title}</h3>
      <dl>{group.tools.map(([name, purpose]) => <div key={name}><dt>{name}</dt><dd>{purpose}</dd></div>)}</dl>
      <a className="doc-text-link" href={hrefFor(group.route)}>{['Explore future sources','View deployment details','Compare technology choices','Review access checks'][selected]} <ArrowRight size={15} /></a>
    </div>
    <div className="platform-cloud">
      <strong className="inline-title"><Server size={18} />Recorded AWS setup</strong>
      <span>1 Fargate task</span><span>10 containers</span><span>4 vCPUs</span><span>16 GiB memory</span>
      <a href={hrefFor('/deployment')}>Capacity still needs load testing →</a>
    </div>
  </section>;
}
