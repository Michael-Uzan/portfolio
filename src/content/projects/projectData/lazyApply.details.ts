import { DETAIL_KIND } from '@/consts/projects.consts';
import type { ProjectDetail } from '@/types/projects.types';

/** From lazy-apply: README (verdict, CV checks, cache) and the compose diagram. */
export const lazyApplyDetails: ProjectDetail[] = [
  {
    kind: DETAIL_KIND.table,
    title: 'Status points',
    intro: 'The model judges each requirement of the posting, and each status is worth points:',
    columns: ['Status', 'Points', 'Meaning'],
    rows: [
      ['STRONG', '1.0', 'The evidence directly shows it'],
      ['PARTIAL', '0.5', 'Adjacent, smaller, or older than asked'],
      ['NONE', '0.0', 'Nothing supports it'],
    ],
  },
  {
    kind: DETAIL_KIND.table,
    title: 'The verdict',
    intro: 'Then a pure function, not the model, decides:',
    columns: ['Coverage', 'Score', 'Verdict', 'What happens'],
    rows: [
      ['< 60%', 'any', 'SKIP', 'No CV. You get the gap list'],
      ['≥ 80%', '≥ 70', 'GENERATE', 'The CV is written'],
      ['anything else', 'any', 'BORDERLINE', 'You decide'],
    ],
    note: 'Coverage counts must-haves only. Score is 80% must-haves, 20% nice-to-haves. The thresholds live in config.py, never inside a prompt.',
  },
  {
    kind: DETAIL_KIND.list,
    title: 'The CV pipeline',
    intro: 'A LangGraph graph, run only on GENERATE. Only two steps call a model:',
    items: [
      'select: pick the evidence worth a line.',
      'compose and summarize: the model writes bullets and the summary.',
      'assemble and verify: code checks every line; a failed position is repaired at most once.',
      'render: WeasyPrint lays out the PDF, trimming until it is exactly one page.',
      'A clean page is stored; the same posting next time is served from cache.',
    ],
  },
  {
    kind: DETAIL_KIND.table,
    title: 'Checked before the PDF is kept',
    columns: ['Check', 'Rule'],
    rows: [
      ['Citations', 'Every bullet cites real, retrieved evidence'],
      ['Numbers', 'Every number appears in the cited evidence'],
      ['Hard facts', 'Employer, title and dates match profile.json'],
      ['Coverage', 'Every must-have the verdict counted is on the page'],
      ['Pages', 'Exactly one. Hobbies go first, then up to 5 weakest bullets'],
    ],
  },
  {
    kind: DETAIL_KIND.code,
    title: 'Never pay twice',
    intro:
      'From my design: the same work is never sent to the model twice. Written bullets are cached under a hash of everything that could change them.',
    label: 'cache key',
    code: `position_key = sha256(
  position_id,
  # case and filler words ignored
  requirements,
  # edit a story, redo only its bullets
  evidence_hashes,
  model_id,
  prompt_version,
)
# same key → cached, no model call`,
  },
  {
    kind: DETAIL_KIND.facts,
    title: 'Second run, same posting',
    items: [
      { label: 'Time', value: '28.5 s → 3.2 s' },
      { label: 'Cost', value: '$0.035 → ~$0' },
      { label: 'Claude calls', value: '5 → 0' },
      { label: 'Tests', value: '800+, offline, ~30 s' },
    ],
  },
  {
    kind: DETAIL_KIND.code,
    title: 'The CLI',
    label: 'terminal',
    code: `uv run lazyapply ingest --data-dir ../data/example          # store evidence once
uv run lazyapply fit    --data-dir ../data/example role.txt  # verdict + citations
uv run lazyapply cv     --data-dir ../data/example role.txt  # one-page PDF
uv run lazyapply eval   --data-dir ../data/example --sweep   # retrieval quality
uv run lazyapply cost                                        # what it all cost
# no keys? add --fake --in-memory`,
  },
];
