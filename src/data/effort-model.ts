export const ACTIVITIES = [
  { name: 'Find and read relevant records', mechanism: 'Bring together ticket history and related information the reader may access.', measure: 'Time spent searching and reading; important information missed.' },
  { name: 'Match related logs and events', mechanism: 'Find log entries belonging to the same request or execution.', measure: 'Time spent linking events; missed or incorrectly matched records.' },
  { name: 'Understand what may have happened', mechanism: 'Draft an explanation with supporting records and possible next checks.', measure: 'Time to a useful explanation; claims without supporting evidence.' },
  { name: 'Check the explanation and sources', mechanism: 'People check source references, current information and the reasoning.', measure: 'Review time, correct references and agreement between reviewers.' },
  { name: 'Prepare the handoff', mechanism: 'Summarize observations, open questions and the proposed next check.', measure: 'Preparation time and clarification requests.' },
  { name: 'Correct and repeat work', mechanism: 'Account for incomplete answers, failed runs and additional human effort.', measure: 'Correction minutes and unsuccessful analyses, including abandoned attempts.' },
];

export const BASELINE = [30, 25, 20, 15, 10, 5];
export const EFFORT_SCENARIOS = [
  { id: 'limited', name: 'Mostly manual research', description: 'AI finds some information, but people still do most of the searching and checking.', minutes: [22, 20, 18, 17, 8, 10] },
  { id: 'connected', name: 'AI finds useful context', description: 'AI brings together relevant records and logs. People review the explanation and decide what to check next.', minutes: [10, 10, 12, 15, 5, 8] },
  { id: 'reusable', name: 'A similar issue was investigated before', description: 'Relevant records and useful prior findings give the team a stronger starting point.', minutes: [5, 5, 8, 12, 3, 7] },
  { id: 'review', name: 'AI needs more correction', description: 'Checking and correcting the AI result takes more time than the assistance saves.', minutes: [25, 25, 25, 20, 10, 15] },
];

export function calculateEffort(before: number[], after: number[], volume: number, eligiblePercent: number, adoptionPercent: number) {
  const baseline = before.reduce((sum, value) => sum + value, 0);
  const assisted = after.reduce((sum, value) => sum + value, 0);
  const difference = baseline - assisted;
  const assistedCases = volume * eligiblePercent / 100 * adoptionPercent / 100;
  const baselineHours = volume * baseline / 60;
  const changeHours = assistedCases * difference / 60;
  return {
    baseline, assisted, difference, assistedCases, baselineHours, changeHours,
    modeledHours: baselineHours - changeHours,
    taskPercent: baseline > 0 ? difference / baseline * 100 : null,
    workloadPercent: baselineHours > 0 ? changeHours / baselineHours * 100 : null,
  };
}
