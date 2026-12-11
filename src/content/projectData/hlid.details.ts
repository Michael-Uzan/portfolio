import { DETAIL_KIND } from '@/consts/projects.consts';
import type { ProjectDetail } from '@/types/projects.types';
import { PROJECT_IMAGES } from '../projects.images';

/** From hlid: README, src/config/defaults.ts, src/consts/stopReasons.ts, samples/nodegoat/*. */
export const hlidDetails: ProjectDetail[] = [
  {
    kind: DETAIL_KIND.image,
    title: 'My first design',
    intro:
      'Drawn before any code: the spec, 13 functions, the agent loop, the data shapes, and who does what: the AI, Node or the repo. About 80% shipped as drawn. The main changes: evidence is checked line by line, the budget is checked before each call, and logging became one trace.',
    image: PROJECT_IMAGES.hlid.design,
    alt: 'My design board for HLID: technical spec, agent loop flow chart and data structures',
  },
  {
    kind: DETAIL_KIND.table,
    title: 'Tools',
    intro: 'The model gets four tools, and nothing else. None of them can write or run anything.',
    columns: ['Tool', 'What it does'],
    rows: [
      ['list_dir', 'Lists a folder. Symlinks are shown, never followed'],
      ['read_file', 'Returns up to 200 numbered lines and logs exactly which lines were shown'],
      ['record_observation', 'Saves a finding. Rejected unless every cited line was actually read'],
      ['submit_report', 'Sends the attack surface map and ends the run'],
    ],
  },
  {
    kind: DETAIL_KIND.facts,
    title: 'Hard limits',
    items: [
      { label: 'Steps', value: '20 max' },
      { label: 'Time', value: '600 s max' },
      { label: 'Budget', value: '$2, checked before each call' },
      { label: 'Bad answers', value: 'more than 3 in a row ends the run' },
      { label: 'Findings', value: '5 max' },
      { label: 'Stops as', value: 'completed · budget · max_steps · timeout · error' },
    ],
  },
  {
    kind: DETAIL_KIND.list,
    title: 'Design calls',
    items: [
      'Grounding checks every cited line and excerpt, not just the file: otherwise the model invents line numbers.',
      'The budget check adds the worst case of the next call, so a run can stop early but never overspend.',
      'Only 408, 429, 5xx and network errors are retried. Retrying a 401 never helps.',
      'Evidence comes first in the schema: Haiku dropped the last field 7 times out of 8.',
    ],
  },
  {
    kind: DETAIL_KIND.code,
    title: 'The report',
    intro:
      'The real result is JSON, checked against a Zod schema. The Markdown report is rendered from it.',
    label: 'report.json (trimmed)',
    code: `{
  "schemaVersion": 1,
  "observations": [{
    "id": "OBS-1",
    "title": "eval() on request body fields (server-side code injection)",
    "evidence": [{
      "filePath": "app/routes/contributions.js",
      "startLine": 30, "endLine": 34,
      "excerpt": "const preTax = eval(req.body.preTax);"
    }],
    "supportingCallIds": ["tool-8"]
  }],
  "stopMetadata": {
    "stoppedReason": "completed", "stepsExecuted": 5,
    "durationMs": 28442, "costUsd": 0.1142, "failures": []
  }
}`,
  },
  {
    kind: DETAIL_KIND.code,
    title: 'The trace',
    intro:
      'Every model call, tool call, retry and stop is one line, so any finding can be traced back to the read that proves it.',
    label: 'trajectory.jsonl (trimmed)',
    code: `{"seq":13,"step":2,"callId":"llm-6","type":"llm_response","tokensIn":11409,"tokensOut":213,"costUsd":0.0163}
{"seq":16,"step":2,"callId":"tool-8","parentCallId":"llm-6","type":"tool_call","payload":{"name":"read_file","input":{"path":"app/routes/contributions.js"}}}
{"seq":17,"step":2,"callId":"tool-8","parentCallId":"llm-6","type":"tool_result","payload":{"name":"read_file","content":"File app/routes/contributions.js (lines 1-80 of 80) …"}}
{"seq":46,"step":5,"callId":"stop","type":"stop_condition","payload":{"reason":"completed","observations":5}}`,
  },
  {
    kind: DETAIL_KIND.table,
    title: 'Tested by liars',
    intro:
      '31 tests run in about a second with no API key. The best ones swap the model for a fake that misbehaves on purpose:',
    columns: ['Fake model', 'Does', 'Result'],
    rows: [
      ['liar', "Cites files it never read, quotes code that isn't there", 'Rejected'],
      ['escaper', 'Tries ../../../etc/passwd and friends', 'All refused'],
      ['sloppy', 'Broken JSON, made-up tools, JSON in a string', 'Recovers'],
      ['runaway', 'Never finishes', 'Stopped, valid partial report'],
      ['honest', 'The happy path', 'Every citation checked'],
    ],
  },
];
