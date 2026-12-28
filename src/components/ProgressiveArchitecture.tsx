import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { ArchitectureCanvas } from './ArchitectureCanvas';

const STAGES = [
  { title: 'Sources', ids: ['sources'], caption: 'ServiceNow and Jira remain authoritative for source records and permissions.' },
  { title: 'Ingestion', ids: ['ing-api', 'scheduler', 'sqs-ing', 'ing-con'], caption: 'API publishes minimal FIFO triggers; the consumer reads source records. A separate scheduler also produces FIFO triggers.' },
  { title: 'Persistence & outbox', ids: ['postgres', 'dynamodb', 'ing-rel', 'sqs-intel'], caption: 'Consumer commits corpus and outbox. Relay reads committed intent and publishes to a separate standard intelligence queue.' },
  { title: 'Identity & ACL', ids: ['zitadel', 'acl'], caption: 'Identity establishes the caller. Central ACL checks current record/field access and consults source authority when required.' },
  { title: 'Query & model', ids: ['query', 'bedrock', 'local-models', 'model-apis'], caption: 'Query reads the corpus and calls ACL and the bounded model gateway; it does not write source business records.' },
  { title: 'Workspace & feed', ids: ['browser', 'ui', 'agent', 'eval', 'efs', 'log-reader', 'eval-files', 'edge', 'platform'], caption: 'UI calls Query, Agent, Ingestion and eligible Evaluation APIs. Agent consumes intelligence events, persists fenced findings, and serves independently authorized polling reads.' },
];

export function ProgressiveArchitecture() {
  const [stage, setStage] = useState(STAGES.length - 1);
  const revealed = useMemo(() => STAGES.slice(0, stage + 1).flatMap(item => item.ids), [stage]);
  return (
    <div>
      <div className="diag-toolbar">
        <div className="parch-steps" role="group" aria-label="Architecture layers">{STAGES.map((item, index) => <button key={item.title} type="button" aria-pressed={stage === index} className={`parch-step-btn ${stage === index ? 'current' : stage > index ? 'done' : ''}`} onClick={() => setStage(index)}>{index + 1}. {item.title}</button>)}</div>
        <div className="btn-row"><button type="button" className="btn btn-secondary btn-sm" aria-label="Previous architecture layer" disabled={stage === 0} onClick={() => setStage(stage - 1)}><ChevronLeft size={14}/></button><button type="button" className="btn btn-primary btn-sm" onClick={() => setStage(stage === STAGES.length - 1 ? 0 : stage + 1)}>{stage === STAGES.length - 1 ? <><RotateCcw size={14}/> Replay</> : <>Next <ChevronRight size={14}/></>}</button></div>
      </div>
      <p className="arch-stage-caption" aria-live="polite"><strong>Layer {stage + 1}/{STAGES.length}:</strong> {STAGES[stage].caption} Layers reveal dependencies, not an execution order.</p>
      <ArchitectureCanvas initialLens="logical" showLensSwitch={false} revealNodeIds={revealed}/>
    </div>
  );
}
