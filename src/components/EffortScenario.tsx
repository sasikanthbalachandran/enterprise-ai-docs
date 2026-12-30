import { useState } from 'react';
import { BarChart3, ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal, Clock3, Pencil } from 'lucide-react';
import { ACTIVITIES, BASELINE, EFFORT_SCENARIOS, calculateEffort } from '../data/effort-model';
import { hrefFor } from '../router';
import './value-dashboard.css';

const number = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 1 });
const percent = (value: number | null) => value === null ? 'No comparison' : `${number(Math.abs(value))}%`;

function duration(minutes: number) {
  const total = Math.round(minutes * 60);
  const whole = Math.floor(total / 60);
  return [whole && number(whole) + ' min', total % 60 && number(total % 60) + ' sec'].filter(Boolean).join(' ') || '0 sec';
}

const defaultScenario = EFFORT_SCENARIOS.find(item => item.id === 'connected')!;

export function EffortScenario() {
  const [selected, setSelected] = useState(defaultScenario.id);
  const [before, setBefore] = useState([...BASELINE]);
  const [after, setAfter] = useState([...defaultScenario.minutes]);
  const [custom, setCustom] = useState<number[] | null>(null);
  const workflows = custom ? [...EFFORT_SCENARIOS, {
    id: 'custom', name: 'Custom times', minutes: custom,
    description: 'Your edited times with AI are saved here until you reset or leave this page.'
  }] : EFFORT_SCENARIOS;
  const [volume, setVolume] = useState(300);
  const [suitable, setSuitable] = useState(180);
  const [usingAI, setUsingAI] = useState(126);
  const [expanded, setExpanded] = useState(false);
  const [seconds, setSeconds] = useState('30');
  const [wait, setWait] = useState('0');
  const [background, setBackground] = useState(false);

  const elapsed = wait === '' || (!background && seconds === '') ? null : after.reduce((sum, minutes) => sum + minutes, 0) + Number(wait) + (background ? 0 : Number(seconds) / 60);
  const eligible = volume > 0 ? suitable / volume * 100 : 0;
  const adoption = suitable > 0 ? usingAI / suitable * 100 : 0;
  const result = calculateEffort(before, after, volume, eligible, adoption);
  const timings: [string, number | null, number | null][] = [
    ['Human effort', result.baseline, result.assisted],
    ['Human review', before[3], after[3]],
    ['AI processing', 0, seconds === '' ? null : Number(seconds) / 60],
    ['Total elapsed time', wait === '' ? null : result.baseline + Number(wait), elapsed],
  ];
  const scale = Math.max(1, ...timings.flatMap(([, a, b]) => [a ?? 0, b ?? 0]));
  const clampCount = (value: string, maximum: number) => Math.min(maximum, Math.max(0, Math.round(Number(value) || 0)));
  const maxStage = Math.max(...before, ...after, 1);
  const maxTotal = Math.max(result.baseline, ...EFFORT_SCENARIOS.map(item => item.minutes.reduce((sum, value) => sum + value, 0)), 1);
  const positive = result.difference >= 0;
  const workloadShare = Math.min(100, Math.abs(result.workloadPercent ?? 0));
  const reset = () => { setCustom(null); setSeconds('30'); setWait('0'); setBackground(false); setSelected(defaultScenario.id); setBefore([...BASELINE]); setAfter([...defaultScenario.minutes]); setVolume(300); setSuitable(180); setUsingAI(126); };

  return <section className="section card value-dashboard" aria-labelledby="effort-title">
    <div className="vd-overview"><header className="vd-heading"><div className="vd-title"><span className="vd-icon"><BarChart3 size={23} aria-hidden="true" /></span><div><div className="doc-eyebrow">Business value explorer</div><h2 id="effort-title">Investigation time with and without AI</h2></div></div><span className="vd-status">Illustrative · Not measured results</span></header>
    <p className="vd-intro">Compare investigation time before and with AI. Choose an example, enter your monthly investigation counts and explore the result.</p><div className="vd-overview-note"><Clock3 size={17} aria-hidden="true" /><span>We count time people spend working, including checks and corrections. The elapsed time estimate also includes any waits you enter.</span></div></div>

    <div className="vd-workflows">
      <div role="tablist" aria-label="Example workflow">
        {workflows.map((workflow, index) => (
          <button key={workflow.id} type="button" role="tab" id={'workflow-' + workflow.id}
            aria-controls="workflow-panel" aria-selected={selected === workflow.id}
            tabIndex={selected === workflow.id ? 0 : -1}
            onClick={() => { setSelected(workflow.id); setAfter([...workflow.minutes]); }}
            onKeyDown={event => {
              const tabs = event.currentTarget.parentElement!.querySelectorAll('button');
              const target = { ArrowLeft: (index + tabs.length - 1) % tabs.length,
                ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
              if (target === undefined) return;
              event.preventDefault();
              tabs[target].focus();
              tabs[target].click();
            }}>
            {workflow.id === 'reusable' ? 'Similar past issue' : workflow.name}
          </button>
        ))}
      </div>
      <p>{workflows.find(item => item.id === selected)?.description}</p>
    </div>
    <div className="vd-workspace" role="tabpanel" id="workflow-panel" aria-labelledby={'workflow-' + selected}><div className="vd-results" data-increase={!positive}>
      <div className="vd-metrics" aria-live="polite" aria-atomic="true">
        <article><span>Human work without AI</span><strong>{number(result.baseline)} min</strong><small>Per investigation</small></article>
        <article><span>Human work with AI</span><strong>{number(result.assisted)} min</strong><small>Including review</small></article>
        <article><span>{result.difference === 0 ? 'Same time' : positive ? 'Less time' : 'More time'} with AI</span>
          <strong>{result.taskPercent === null ? '—' : percent(result.taskPercent)}</strong>
          <small>{number(Math.abs(result.difference))} min {result.difference === 0 ? 'difference' : positive ? 'saved' : 'added'}</small>
        </article>
        <article><span>Monthly change</span><strong>{number(Math.abs(result.changeHours))} h</strong>
          <small>{!result.changeHours ? 'No change' : positive ? 'Time saved' : 'Extra work'}</small>
        </article>
      </div>
      <figure className="vd-compare">
        <figcaption>Time per investigation <span>Illustrative estimates</span></figcaption>
        <div className="vd-line vd-labels" aria-hidden="true">
          <span>Measure</span><span className="vd-space" /><span>Before AI</span><span>With AI</span>
        </div>
        {timings.map(([name, manual, assisted]) => (
          <div className="vd-line" key={name}>
            <strong>{name}</strong>
            <div className="vd-bars" aria-hidden="true">
              {[manual, assisted].map((value, index) => <i key={index} style={{width: ((value ?? 0) / scale * 100) + '%'}} />)}
            </div>
            <span aria-label="Before AI">{manual === null ? '—' : duration(manual)}</span>
            <span aria-label="With AI">{assisted === null ? '—' : duration(assisted)}</span>
          </div>
        ))}
        <p>Human effort includes review. Both totals include the same other waits. {background ? 'AI finished before work began, so it adds no waiting time.' : 'With AI, elapsed time also includes the full processing time.'}</p>
      </figure>
      <p className="vd-summary">Across {number(volume)} investigations, the team uses AI on <strong>{number(usingAI)}</strong> and handles <strong>{number(volume - usingAI)}</strong> without AI.
        {!result.baseline && ' Enter a time before AI to compare percentages.'}</p>
    <details className="vd-recorded"><summary>What did the application logs measure?</summary>
        <p>From 21 to 27 December 2026, the sandbox recorded 12 Intelligence Feed read timings. Four entries with access check timings took 23.76 to 24.54 seconds. The other eight took 1.19 to 3.67 milliseconds. These events cover backend feed reads and do not confirm successful delivery.</p>
        <p>The logs reviewed did not establish model processing time, human review time or the full investigation duration. The calculator excludes feed timings. All editable times are estimates.</p>
      </details>
      <div className="vd-charts">
      <article className="vd-panel"><div className="vd-panel-head"><div><span className="doc-eyebrow">Time by activity</span><h3>Which parts of the investigation change?</h3></div><div className="vd-legend"><span><i />Before AI</span><span><i />With AI</span></div></div><p>Each pair of bars shows people's working minutes on one activity. A shorter blue bar means less time with AI. Checking and corrections can still take longer.</p>
        <div className="vd-activity-chart">{ACTIVITIES.map((activity, i) => <div className="vd-activity" key={activity.name}><div><strong>{activity.name}</strong><span>{number(before[i])} → {number(after[i])} min</span></div><div className="vd-bar-pair" aria-hidden="true"><span style={{ width: `${before[i] / maxStage * 100}%` }} /><span style={{ width: `${after[i] / maxStage * 100}%` }} /></div></div>)}</div>
      </article>
      <article className="vd-panel"><span className="doc-eyebrow">Time across the whole team</span><h3>Why is the monthly percentage different?</h3>
        <div className="vd-workload"><svg viewBox="0 0 160 160" role="img" aria-label={`${percent(result.workloadPercent)} ${positive ? 'lower' : 'higher'} working time across all monthly investigations`}><circle cx="80" cy="80" r="64" fill="none" stroke="#e4eaf5" strokeWidth="13" /><circle cx="80" cy="80" r="64" fill="none" stroke={positive ? 'var(--accent)' : '#b45309'} strokeWidth="13" pathLength="100" strokeDasharray={`${workloadShare} 100`} transform="rotate(-90 80 80)" strokeLinecap="round" /><text x="80" y="78" textAnchor="middle" className="vd-ring-value">{result.workloadPercent === null ? '—' : percent(result.workloadPercent)}</text><text x="80" y="99" textAnchor="middle" className="vd-ring-label">{positive ? 'less time' : 'more time'}</text></svg><dl><div><dt>Team hours before AI</dt><dd>{number(result.baselineHours)} h / month</dd></div><div><dt>Team hours with AI on selected investigations</dt><dd>{number(result.modeledHours)} h / month</dd></div><div><dt>Investigations using AI, as a share of all work</dt><dd>{number(eligible * adoption / 100)}%</dd></div></dl></div>
        <p>{result.taskPercent === null || result.workloadPercent === null ? 'A percentage comparison needs a nonzero original working time and at least one monthly investigation.' : `AI changes the time for ${number(usingAI)} of your ${number(volume)} investigations. That is why ${percent(result.taskPercent)} ${positive ? 'less' : 'more'} time on an investigation using AI becomes ${percent(result.workloadPercent)} ${positive ? 'less' : 'more'} working time across the whole month.`} Saved working hours could be used for other tasks. They are not a cash saving or a staffing recommendation.</p>
        <div className="vd-formula"><strong>Calculate the monthly change</strong><span>Investigations using AI × minutes {positive ? 'saved' : 'added'} per investigation ÷ 60</span><span className="vd-equation">{number(usingAI)} × {number(Math.abs(result.difference))} ÷ 60 = {number(Math.abs(result.changeHours))} hours {positive ? 'saved' : 'added'}</span></div>
      </article>
    </div>

    <article className="vd-panel vd-sensitivity">
      <span className="doc-eyebrow">Published research</span>
      <h3>How does this example compare with other teams?</h3>
      <p>The figures above come from the minutes you enter. Neither study measured Enterprise AI or established an optimal percentage for a full investigation.</p>
      <div className="vd-sensitivity-grid vd-research">
        <div>
          <strong>Support chats took 8.5% less time</strong>
          <p>In a field study of 5,172 support agents, average chat duration fell by 3.7 minutes from a starting point of 43 minutes. This is closest to finding records and answering questions. Chat duration also includes time an analyst might spend waiting.</p>
          <a href="https://doi.org/10.1093/qje/qjae044">Generative AI at Work, Table III ↗</a>
        </div>
        <div>
          <strong>Security analysts wrote summaries 39% faster</strong>
          <p>Microsoft’s randomized trial reported 22% faster completion across its set of security tasks. The larger result applied to incident summaries alone. Compare that task with preparing a handoff, which is only one part of this example.</p>
          <a href="https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/final/en-us/microsoft-brand/documents/microsoft_security_copilot_economic_report_v4_accessible.pdf#page=6">Microsoft Security Copilot trial, page 6 ↗</a>
        </div>
      </div>
      <p className="doc-reference-note"><strong>What to test here</strong> For AI log troubleshooting, time how long it takes to link events and verify an explanation. For proactive intelligence, track how soon a useful finding reaches the team and how often it needs correction. Compare similar cases with and without AI.</p>
    </article>
    <article className="vd-panel vd-sensitivity"><div className="vd-panel-head"><div><span className="doc-eyebrow">Compare the four examples</span><h3>How would another example change the result?</h3></div><span className="vd-unit">Human working minutes per investigation using AI</span></div><p>Each example uses the same monthly counts and the same time before AI. Only the time with AI changes. The fourth example includes extra review. These are illustrations, not a promised range of results.</p><div className="vd-sensitivity-grid">{EFFORT_SCENARIOS.map(scenario => { const model = calculateEffort(before, scenario.minutes, volume, eligible, adoption); return <div key={scenario.id}><strong>{scenario.name}</strong><div className="vd-sensitivity-track" aria-hidden="true"><span style={{ width: `${model.assisted / maxTotal * 100}%` }} className={model.difference < 0 ? 'vd-adverse' : ''} /></div><span>{number(model.assisted)} min · {percent(model.taskPercent)} {model.difference >= 0 ? 'less' : 'more'} effort</span><small>{number(Math.abs(model.changeHours))} h / month {model.difference >= 0 ? 'saved' : 'added'}</small></div>; })}</div></article>


    <div className="vd-expand-row"><button type="button" className="btn" aria-expanded={expanded} aria-controls="effort-detail" onClick={() => setExpanded(!expanded)}>{expanded ? <ChevronUp size={17} aria-hidden="true" /> : <ChevronDown size={17} aria-hidden="true" />}{expanded ? 'Hide measurement guidance' : 'How to measure these results in real work'}</button></div>
    <div id="effort-detail" hidden={!expanded}>
      <div className="vd-panel vd-method"><h3>What each activity includes</h3><dl>{ACTIVITIES.map(activity => <div key={activity.name}><dt>{activity.name}</dt><dd>{activity.mechanism} Measure: {activity.measure}</dd></div>)}</dl></div>
            <div className="vd-evidence-grid">
        <article className="vd-panel"><span className="doc-eyebrow">Check the numbers in real work</span><h3>How to find out whether time is actually saved</h3><ol><li>Define comparable tasks, complexity, source coverage and a shared quality standard.</li><li>Record active effort by activity, passive waiting and end to end elapsed time separately.</li><li>Include corrections, unsuccessful runs and cases where assistance is not useful.</li><li>Compare representative samples and report sample size, median, spread and reviewer agreement.</li></ol><a href={hrefFor('/validation')}>Review implementation evidence and its limits →</a></article>
        <article className="vd-panel"><span className="doc-eyebrow">Keep quality and cost in view</span><h3>What else should the team check?</h3><ul><li>Useful finding rate, missed relevant evidence and citation accuracy.</li><li>Time to a validated diagnosis, operational recovery and repeat issues.</li><li>Model usage, source API usage, infrastructure, onboarding and ongoing review cost.</li><li>Source eligibility, worker capacity, rate limits and permissions under representative load.</li></ul><p>No ROI, cost saving, diagnostic accuracy or supported processing volume is established by this calculation.</p></article>
        <article className="vd-panel"><span className="doc-eyebrow">Beyond working time</span><h3>What does a useful result look like?</h3><dl className="vd-measure-list"><div><dt>Proactive intelligence</dt><dd>Source change to useful finding; relevance and missed cases in a reviewed sample.</dd></div><div><dt>AI log troubleshooting</dt><dd>Evidence correlation, supported explanations, reviewer corrections and useful next checks.</dd></div><div><dt>Cited answers</dt><dd>Context gathering effort, source support, access correctness and handoff quality.</dd></div></dl><a href={hrefFor('/roadmap')}>Explore broader evidence sources →</a></article>
      </div>
    </div>

    </div>

    <aside className="vd-settings" aria-labelledby="vd-settings-title">
      <header className="vd-settings-heading">
        <div><Pencil size={18} aria-hidden="true" /><h3 id="vd-settings-title">Customize your scenario</h3></div>
        <span>Edit the numbers for the selected workflow. The charts update as you type.</span>
      </header>
      <section className="vd-time-editor vd-detail" aria-labelledby="vd-time-title"><h4 id="vd-time-title">Working minutes per investigation</h4><p>Edit either column. Include time spent checking and correcting.</p>
        <div className="vd-time-columns" aria-hidden="true"><span>Activity</span><span>Without AI</span><span>With AI</span></div>
        {ACTIVITIES.map((activity, i) => <div className="vd-time-row" key={activity.name}><span>{activity.name}</span>{(['before', 'after'] as const).map(period => <input key={period} type="number" min="0" max="1440" step="1" value={(period === 'before' ? before : after)[i]} aria-label={`${activity.name}, ${period === 'before' ? 'before' : 'with AI'}, analyst minutes`} onChange={event => { const value = Math.min(1440, Math.max(0, Number(event.target.value) || 0)); const times = (period === 'before' ? before : after).map((item, index) => index === i ? value : item);
          if (period === 'before') setBefore(times);
          else { setAfter(times); setCustom(times); setSelected('custom'); } }} />)}</div>)}
        {selected === 'custom' && <p className="vd-custom">Your own times are active. Choosing another example replaces only the With AI times.</p>}
      </section>
          <section className="vd-time-editor">
        <h4>Elapsed time per investigation</h4>
        <p>Enter estimates for one analyst from the start of work through handoff. The starting values of 30 seconds for AI and 0 minutes for other waits are illustrative. Edit them to try your own estimates.</p>
        <label className="vd-duration">AI processing (seconds)<input type="number" min="0" step="any" placeholder="—" value={seconds} onChange={e => setSeconds(e.target.value === '' ? '' : String(Math.max(0, Number(e.target.value))))} /></label>
        <label className="vd-duration">Other waits in both cases (min)<input type="number" min="0" step="any" placeholder="—" value={wait} onChange={e => setWait(e.target.value === '' ? '' : String(Math.max(0, Number(e.target.value))))} /></label>
        <label className="vd-ready"><input type="checkbox" checked={background} onChange={e => setBackground(e.target.checked)} />AI result ready before work begins</label>
        <p>Otherwise the analyst waits for the full AI run. Count only additional delays under other waits. Enter 0 if there are none.</p>
      </section>
      <div className="vd-controls" aria-label="Enter monthly investigation counts"><div><SlidersHorizontal size={17} aria-hidden="true" /><strong>Change these three numbers</strong><span>Results update as you type</span></div><div className="vd-fields">
      <label htmlFor="vd-total"><span>Total investigations</span><input id="vd-total" aria-describedby="vd-total-help" type="number" min="0" max="100000" step="1" value={volume} onChange={event => { const value = clampCount(event.target.value, 100000); setVolume(value); setSuitable(current => Math.min(current, value)); setUsingAI(current => Math.min(current, value)); }} /><small>per month</small><p id="vd-total-help">All comparable investigations your team handles in a month.</p></label>
      <label htmlFor="vd-suitable"><span>Investigations AI could help with</span><input id="vd-suitable" aria-describedby="vd-suitable-help" type="number" min="0" max={volume} step="1" value={suitable} onChange={event => { const value = clampCount(event.target.value, volume); setSuitable(value); setUsingAI(current => Math.min(current, value)); }} /><small>out of {number(volume)} total</small><p id="vd-suitable-help">Work with supported records or logs that the reader is allowed to access.</p></label>
      <label htmlFor="vd-using"><span>Investigations where AI is used</span><input id="vd-using" aria-describedby="vd-using-help" type="number" min="0" max={suitable} step="1" value={usingAI} onChange={event => setUsingAI(clampCount(event.target.value, suitable))} /><small>out of {number(suitable)} AI could help with</small><p id="vd-using-help">Your team may not use AI every time. Only this count receives the time change.</p></label>
    </div><p className="vd-count-note">Lowering an earlier count also lowers later counts when needed, so the totals stay consistent.</p></div>

      <button type="button" className="btn vd-reset" onClick={reset}><RotateCcw size={15} aria-hidden="true" />Restore example numbers</button>
    </aside>
    </div>
    <footer className="vd-footnote">Example calculations only. This explorer compares time spent by people. It does not establish faster issue resolution, cash savings, automatic repairs or tested system capacity. Replace example numbers with observed results before presenting a measured benefit.</footer>
  </section>;
}
