# RTQ Review Content Web

Internal Next.js application for reviewing RTQ paper content directly from the
active `rtq-content` checkout. It does not consume generated Markdown. Paper
content is presented as a review surface, with targeted source-field and
question-tag editing for writable paper collections. Review outcomes, comments,
and product-wide findings use the shared review database.

The application currently provides collection and file browsing, full nested
paper presentation, corpus-wide canonical question search, five-axis runtime
tag filters, independent question and answer content-RAG filters, rendered and
raw content views, allowlisted canonical paper assets, database-backed outcome
submission, local append-only review comments, and a separate product-wide
finding inbox. Question tags show as one table per question (Inherited, Set
here and Final rows under a column per axis, with Reasoning first, then
Family, Math, Frame and Markers; saves store tags in that order, with legacy
`t...` tags last). In writable collections the Set
here row and the Inherited row's "Use parent tags" switch are always editable,
with no separate edit mode, and every change persists directly to that
question's source TOML; tag controls are disabled while a source edit is open;
image tags are deprecated and are neither editable nor displayed (they stay
in the source content). A filter-aware left rail links directly to every visible
question, subquestion, and sub-subquestion. The read-only `corpusAllTopicsToml`
collection exposes the complete one-way projection across every active tag.

The landing-page paper browser is supplied by the workspace-owned
`@rtq/review-paper-browser` package and is shared with Review Tag Web. The
package owns collection grouping, paper rows, metadata and content search,
pagination, URL query state, and responsive styling. This app composes its
corpus search, review queues, and macro links into the shared rail; its selected
paper remains the private `ReviewSurface`.

Authored `PaperList` wrappers render directly in question, answer, working,
formula, and tip Markdown. The optional `listStyleType` uses the shared review
contract and browser-native CSS markers; raw source retains the authored
wrapper. Unwrapped ordered and unordered lists default to `decimal` and `disc`.

Authored `PaperTable` wrappers use the same strict property vocabulary,
defaults, semantic header transformations, and presentation layouts as RTQ web.
Invalid attributes or table structures surface as preparation notes, while the
raw source retains the authored wrapper. Raw GFM tables use the same visual
defaults without claiming explicitly authored configuration.

The paper index also links to a dedicated read-only view of the canonical
`packages/papers/macros/content/expansions.toml`. That page treats the file as
one review document and shows every macro's source and rendered expansion
without paper review controls.

Its direct-TOML KaTeX macro path and current semantic-colour conformance are
recorded in the canonical
[RTQ KaTeX Semantic Colour Architecture](https://github.com/Read-The-Question/rtq-web/blob/develop/apps/web/docs/architecture/design-system/katex-semantic-colours.md).

## Requirements

- Node.js 24.22.2 and pnpm 10.15.1 from the workspace root
- A sibling `../rtq-content` checkout, or `RTQ_CONTENT_ROOT` set to a complete
  `rtq-content` Git root

The paper-page masthead reports that outcomes and comments use local SQLite;
individual question review panels do not repeat it.

`RTQ_REVIEWER` sets the short reviewer identity sent with outcomes and recorded
with comments; it defaults to `ap` and accepts letters, numbers, dots,
underscores, and hyphens.

## Local use

From the `rtq-review` workspace root:

```bash
pnpm review-content-web:dev
```

Open `http://localhost:3001`.

The paper index reads the current working tree on each refresh. A selected paper
uses a stable route shaped as `/papers/<collection>/<source-relative-path>`.

## Live source behavior

`PaperImage` variants resolve through `<owner>/manual/`,
`<owner>/generated/v1/diagrams/`, and `<owner>/generated/v2/diagrams/` beneath
the canonical paper folder for questions, workings and answers. Manual and
retired manual variants appear as **Original**; V1 and V2 remain independently
selectable, and matching versioned `debug-assets/` SVGs are optional. Each path
selects its own adjacent sidecar and technical metadata. Saved prepared
preferences migrate to V1. Provenance is folder-based, not an SVG/raster
distinction. The asset route rejects old flat
question URLs and does not expose sidecars. Generated `LongDivision` uses
owner-scoped routes: question-only diagrams live under
`questions/generated/long-division/`, while worked variants remain under
`workings/generated/long-division/` and `answers/generated/long-division/`.
Question metadata contains no quotient or remainder. No doctor check is added
to reviewer builds, startup, or requests.

SVGs retain their intentional natural size, shrink proportionally to the
shared 75% floor and then scroll locally. `displaySize` caps remain raster-only;
alignment defaults to start and indentation to none. The **SVG image size**
preference (`image-scale`) scales only the generated SVG versions. Because
original scans are rasters, an independent **Original image size** preference
(`original-image-size`, Small by default, then Medium and Large) raises the
width cap on **Original** variants alone. It is a floor over the authored
`displaySize`, so a paper that authored `lg` or `full` never shrinks at the
Small default, and an enlarged original fills the raised cap rather than
staying at its intrinsic width. Inline and external SVGs
use the shared [SVG preparation bridge](../../packages/review-paper-assets/README.md).
Inline utilities compile from the actual SVG against the retained light palette,
scoped to the SVG host. Current review surfaces are light-only, not production
dark-mode parity.

**Versions → Production** (`image-versions=production`, remembered per
session) previews images as the website shows them. Each `PaperImage` shows
only the variant production publishes: V2, then V1, then the manual image, as
rtq-web's `resolveScopedPaperImageAsset` chooses; debug and retired-only
variants are never shown, and an image with none shows the missing-image
placeholder. Images use production sizing with no version labels or
comparison cards: rasters fill their `displaySize` cap inside the paper
surface, SVGs keep their natural width, shrink to the readable minimum and then
scroll, and a `PaperImageList` is drawn once with production item widths (SVG
natural width, otherwise the raster cap). The paper column is capped at
production's widest column (63rem). There is no device switch: resize the
window, since the image-list layout follows its container width and spacing
follows the window as on the website. The column is narrower than production's
at the same window width while the outline, PDF and review panes are open.
**SVG image size** and **Original image size** do not apply and are disabled.
This is a visual preview only; production validation stays with
`assets:doctor`. The comparison versions are kept and return when Production
is switched off.

`PaperImage` attributes `family` and `type` are occurrence-local authoring
metadata. The raw source retains them; preparation ignores them for rendering,
URLs and accessibility, without adding a value/pair validation gate or changing
incomplete-content handling. Classification validation belongs to the tag editor
and production preparation, not this preview. The versioned vocabulary,
independent family/type values, guide status and last-updated metadata are owned by
[assets image dimensional tags](https://github.com/Read-The-Question/rtq-content/blob/develop/packages/assets/docs/reference/image-dimensional-tags.md).
The version-5 display reads one family and space-separated type members, showing
each member independently (including unsupported values for correction).
This does not dispatch primitives, hide images or change accessibility.

For manual `PaperImage` metadata, `alt: null` remains `pending`, `alt: ""`
remains `reviewed-decorative`, and informative text remains
`reviewed-informative` in the rendered image's `data-alt-review` attribute.
These states do not add review controls or require completing placeholder
sidecars. Descriptions use image-specific `aria-describedby` associations to
hidden text rather than hover titles. Ordinary Markdown image titles and
generated long-division rendering retain their existing behaviour.

The reviewer deliberately retains its existing incomplete-manual-asset
fallbacks. Existing generated diagrams require valid scope, delivery and
informative wording. SVG preparation errors (including missing intentional
dimensions) surface as field preparation issues rather than silently falling
back to a manual image. A rendered preview is not evidence that assets pass production
validation. Run `assets:doctor` in `rtq-content/packages/assets` for warnings,
or `assets:doctor:strict` for the strict asset/metadata gate. Authoring
validation remains a separate source/production-tooling responsibility; doctor
does not necessarily cover every authoring rule. The reviewer does not
duplicate those checks or provide an asset-diagnostics UI.

The index enumerates every supported collection on each request, so additions,
removals, and renames appear after a page refresh. It keeps only paper summaries
in a process-local cache and uses each file's filesystem fingerprint to reparse
changed metadata; unchanged paper bodies are not repeatedly parsed. The first
index request after a server restart rebuilds this disposable cache directly
from TOML. No generated Markdown or durable index is involved.

A paper route is dynamic and reads the selected TOML directly for every server
request. While a paper remains open, returning focus to the tab or making a
hidden tab visible checks only that selected file—there is no polling and no
corpus rescan. If its content hash changed, the current rendered view remains
available and a banner offers a controlled refresh. Temporarily invalid TOML,
deleted or moved files, and failed checks have separate retryable notices.

Development and production builds use the same behavior. In development, edit
the content checkout and return to the review tab to trigger the selected-file
check. In production, the Node.js process must be able to see the same local
checkout; each process maintains its own disposable index-summary cache.
Dimensional and RAG filtering operates entirely on the already loaded paper in
the browser and does not read TOML or contact an external state service.

## Paper text type and rhythm

Paper fields read as they do on RTQ web, so review judgements about spacing and
type carry over. `src/app/fonts.ts` loads Besley and Source Sans 3 as the web
does, and the voice block in `src/app/globals.css` ports
`paper-view-rich-text.module.css` from rtq-web
(`apps/web/src/components/app/papers/paper-view-section/paper-view-rich-text/`):
per-voice font, size, line height and weight at the normal-view size, and the
block, table, image and list-item sibling spacing. Port production changes to
that block. Review chrome (headers, controls, author notes) keeps
the review type, and column widths follow the review layout, so line wrapping
can differ from the web.

## Corpus search

Open `/search`, or select **All questions** in the landing-page rail, to search
authored question, answer, and working source across the complete canonical
`toml` collection. Search results are complete top-level question trees, so a
nested match retains its surrounding question context. Each result uses the
same `ReviewSurface` as a paper page, including the sticky review console,
question/answer switching, filters, status backgrounds, outcomes, comments,
image review, and global findings. Each result retains its canonical paper,
node, UUID, RAG state, and source version for validation and links back to that
paper; only its cross-paper display ID is synthetic.

Result pages contain 20, 50, or 100 question trees and are ordered by canonical
paper path, section, and question position. Opaque cursors preserve that stable
order between Next and Previous pages without exposing filesystem paths. The
server stops after establishing whether another page exists rather than
building or returning an unbounded result set. Changing the expression, scope,
or page size starts again from the first result.

## Review controls

- Combine tags within any of the five dimensions and filter question content,
  question image, answer content, and answer image RAG states independently.
  The shared URL preserves the complete
  filter scope across refreshes, along with the active matching question.
- Peer-review outcome filters allow every outcome to be selected even when its
  current count is zero. Multiple outcomes on one side use OR, so reviewers can
  select both the current and intended next outcome before changing a request.
  **Reset** in that band clears all four outcome selections while
  preserving content-RAG and dimensional filters.
- Use **Clear all** to reset both state facets, all five tag dimensions, and the
  active question while retaining unrelated display parameters.
- Use the simple display switches to show or hide workings and answers,
  dimensional tags, raw TOML values, and the selected review and feedback
  target. Review panels and populated feedback histories are independently
  visible for each side, so the sticky quick-review controls
  can be used with feedback visible and the full panels hidden. Display
  preferences stay in local browser storage; existing settings initially show
  feedback wherever the corresponding review panel was visible.
- Use **Questions shown** under **View options** to show every question tree,
  only trees containing a `PaperImage`, or only trees containing a rendered
  table. Image and table matching covers question, working, formula, tip,
  answer, key, and option fields. A nested match retains its ancestors while
  unrelated nested siblings are hidden; the left rail and review navigation
  follow the same visible result.
- Use the persistent **Simple review** switch to choose between **Looks good**,
  **Make a change**, and **Reset**, or the complete descriptive request set.
  Detailed mode adds **Change Complete**, **Block it**, and **Coming
  Soon**. The interface never requires reviewers to interpret internal PR
  codes. Reset clears only the state-scoped database request and never removes
  feedback.
- The **Review target** selector persists the chosen Question or Answer side in
  local browser storage, so quick-review actions keep the same target after a
  refresh.
- Status follows the review in hand: only the tracks the Review target and
  panel mode select (for example Answer and Answer image) appear. Each
  top-level question's badges, the side review panel, and the panel under
  each question show that track's RAG state with the outcome recorded at it,
  such as **Answer · G0 · Not reviewed**. **Not reviewed** means no outcome is
  recorded at the current RAG state yet; it resets when the state moves on.
  The paper header counts top-level questions per RAG state for the same
  tracks; search results show only the paper, question, year and path.
- Image `generated`, `screenshot`, and decorative-ignore selections save
  immediately to the review database for the image track's exact current RAG
  state. They do not require or modify an image review outcome; rapid changes
  for one target are serialized and refresh-safe.
- Authored `<PaperSmall>...</PaperSmall>` supplementary text renders as a
  semantic native `small` element at a restrained relative size, including
  inline maths, without acquiring footnote behaviour.
- Rendered workings follow the production RTQ hierarchy: formulas and tips use
  labelled rows, later methods have their own divider, and authored
  `WorkingSection` stages retain their titles and connected side rail. Hidden
  stages remain absent from the rendered view but are still inspectable through
  **Raw source**.
- Working and answers read in one column, in the production site's order,
  each row labelled in a left pane as on production: **Keep in mind** and
  **Formulas used** (pin), **Working**, then **Answer** (tick; option, then
  key = answer). Rows with only `%empty%` placeholders are not shown.
- **Raw** in the toolbar shows the authored TOML: **Off**, **Question**,
  **Workings & answers** or **Both**. Question source sits under the question.
  Workings & answers source comes after the rendered answer as one block, in
  the same order (Keep in mind, Formulas used, Working, then Option, Key and
  Answer for each answer), each with **Edit** at the right of its name. Fields
  holding `%empty%` are still listed, so they can be filled in. The two
  parts are remembered separately per review session; the retired single Raw
  source switch turns both on.
- Use **Show previous feedback** to reveal immutable feedback from RAG states
  other than the current state; it is off by default. Each feedback region
  reports current and previous counts even when history is hidden.
- Use **Global finding** when an observation requires work across the review
  content product rather than feedback on the selected question. The composer
  requires only the finding; product scope is fixed and the current paper,
  question node, side, source version, reviewer, and submission identity are
  captured automatically. Submission closes the composer and does not add a
  marker, count, or finding list to the paper.
- Use the Previous/Next controls or `J`/`K` (`Alt` + arrow keys also work) to
  move through matching top-level question trees. The left question rail is
  built from that same filtered result and links to every displayed hierarchy
  level.
- Assets and projected or exemplar TOML collections remain read-only. Writable
  paper collections permit scoped source-field and question-tag updates with
  source-version conflict detection. The asset route exposes allowlisted
  binaries in each owner's `manual/`, `generated/v1/diagrams/`, and
  `generated/v2/diagrams/` directories,
  plus generated long-division SVGs for questions, workings, and answers.
  Sidecars and source recipes remain private.

## Review persistence

Question and answer outcomes are stored by UUID, side, and current canonical
RAG state in the shared review store; a reload displays only an exact
current-state match. Reset clears only that match. Live identity and
content-state validation run before every write.

The store accepts only the canonical actionable requests: `PRG`,
`PRCR`, `PRCC`, `PRBD`, and `PRCS`. Retired aliases and outcomes are rejected at
the application boundary. A missing request is the `PRNS` default; the UI
represents that state through Reset rather than submitting `PRNS` as another
transition trigger.

Comments are appended through Drizzle to
`<rtq-review>/database/review-content.sqlite`. Every question, subquestion, and
sub-subquestion uses its own UUID and review side for feedback. Collection,
paper path, and `rtq-question-id` are verified submission context but are not
persisted comment identity. Nested nodes inherit only the corresponding
question or answer RAG state from their containing top-level question.
Current-state comments appear against their exact node by default; **Show
previous feedback** also reveals earlier-state history. Feedback uses a
prominent full-width treatment below its stable Add Comment form, so appended
history does not move the composer farther down. All comments are read-only
after creation, with no edit, delete, or reset route. The main SQLite database
is versioned with this repository so feedback can be read from other machines;
its journal, WAL, and SHM sidecars remain ignored.

Global findings use a separate `global_review_findings` model and are never
loaded with paper comments. New rows start as `todo`. A roadmap or Jira
integration can read the active inbox with `GET /api/review/findings`, then mark
one consumed with `PATCH /api/review/findings` and the JSON body
`{"id":"<finding UUID>","processedBy":"<identity>"}`. Processing records
`processedAt` and `processedBy`, changes the status to `processed`, and removes
the row from subsequent active-inbox responses. There is intentionally no Jira
URL field or paper-context finding history.

## Checks and production build

```bash
pnpm --filter rtq-review-content-web format:check
pnpm --filter rtq-review-content-web lint:check
pnpm --filter rtq-review-content-web types
pnpm --filter rtq-review-content-web test
pnpm --filter rtq-review-content-web database:tracking:check
pnpm --filter rtq-review-content-web build
```

With the dev server running, the representative live-content route smoke test
is available as:

```bash
pnpm --filter rtq-review-content-web test:browser
```

## Acceptance walkthrough

Use a disposable or development review database for this walkthrough.

1. Open one canonical paper and one derived paper, and confirm their raw values
   and allowlisted paper assets come directly from the content checkout.
2. Select tags in two dimensions, confirm the visible set is reduced using OR
   within each dimension and AND across dimensions, then add independent
   filters for all four question, question-image, answer, and answer-image
   RAG-state tracks.
3. Copy the filtered URL, refresh, and confirm the filter scope is restored.
   Use **Clear all**, then reopen the copied URL to prove clear and restore
   independently.
4. Turn on **Tags**, change a question's Set here tags or its "Use parent
   tags" switch, and confirm that the exact source TOML updates immediately.
   Confirm inherited tags update on descendants.
5. Submit a content or image outcome and confirm the success state is
   visible without changing the source TOML.
6. Append feedback to a question or nested question, refresh, and confirm it
   remains attached to that exact UUID at the current top-level RAG state.
7. Change the current state, confirm the earlier feedback is hidden, then turn
   on **Show previous feedback** and confirm the prior-state feedback appears
   in its original context.
8. Open **Global finding** from a selected question, confirm the product scope
   and source context are prefilled, submit one finding, and confirm no finding
   indicator appears on the paper. Read it through `GET /api/review/findings`,
   process it through `PATCH /api/review/findings`, and confirm it no longer
   appears in the active response.
