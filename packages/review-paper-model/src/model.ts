/**
 * Axis order for display and storage. Reasoning comes first: when present it
 * is the primary tag and controls the answer route (owner decision,
 * 2026-11-22; see rtq-content dimensional-tagging-workflow.md).
 */
export const DIMENSIONAL_TAG_AXES = [
  'reasoning',
  'family',
  'math',
  'frame',
  'marker',
] as const;

export const REVIEWABLE_COLLECTION_IDS = [
  'toml',
  'focusPaperToml',
  'paperAnswerRagToml',
  'focusPaperAnswerRagToml',
  'corpusPrimaryTopicToml',
  'focusCorpusPrimaryTopicToml',
  'corpusAllTopicsToml',
  'corpusQuestionRagToml',
  'corpusAnswerRagToml',
  'corpusQuestionReviewRagToml',
  'corpusAnswerReviewRagToml',
  'corpusQuestionImageReviewRagToml',
  'corpusAnswerImageReviewRagToml',
  'focusCorpusQuestionRagToml',
  'focusCorpusAnswerRagToml',
  'focusCorpusQuestionImageRagToml',
  'focusCorpusAnswerImageRagToml',
  'focusCorpusQuestionReviewRagToml',
  'focusCorpusAnswerReviewRagToml',
  'focusCorpusQuestionImageReviewRagToml',
  'focusCorpusAnswerImageReviewRagToml',
  'corpusPrimaryTopicAnswerRagToml',
  'focusCorpusPrimaryTopicAnswerRagToml',
] as const;

export type DimensionalTagAxis = (typeof DIMENSIONAL_TAG_AXES)[number];
export type RegisteredPaperCollectionId =
  (typeof REVIEWABLE_COLLECTION_IDS)[number];
export type ExemplarPaperCollectionId = `exemplarsLevel${number}Toml`;
export type PaperCollectionId =
  RegisteredPaperCollectionId | ExemplarPaperCollectionId;
export type EditablePaperCollectionId = Exclude<
  RegisteredPaperCollectionId,
  'corpusAllTopicsToml'
>;

export type DimensionalTagOrigin = 'explicit' | 'inherited' | 'implicit';

export type EffectiveDimensionalTag = Readonly<{
  axis: DimensionalTagAxis;
  inheritedFromNodeId?: string;
  origin: DimensionalTagOrigin;
  value: string;
}>;

export type QuestionTagCatalog = Readonly<
  Record<DimensionalTagAxis, readonly string[]>
>;

export type ReviewNodeTagState = Readonly<{
  effectiveTags: readonly EffectiveDimensionalTag[];
  explicitInherit: boolean | null;
  explicitTags: readonly string[];
  inheritedTags: readonly EffectiveDimensionalTag[];
  nodeUuid: string;
}>;

export type PaperCollection = Readonly<{
  description: string;
  directory: PaperCollectionId;
  exemplarLevel?: number;
  generated: boolean;
  id: PaperCollectionId;
  label: string;
  readOnly: true;
  supportsOriginalPdf: boolean;
}>;

export type PaperSourceProvenance = Readonly<{
  kind: 'canonical' | 'derived' | 'exemplar';
  sourcePaperStems: readonly string[];
}>;

export type PaperRagStateCount = Readonly<{
  count: number;
  state: string;
}>;

export type PaperRagStateCounts = Readonly<
  Record<ReviewStateFilterSide, readonly PaperRagStateCount[]>
>;

export type PaperSource = Readonly<{
  collection: PaperCollection;
  fileName: string;
  focusGroups: readonly string[];
  provenance: PaperSourceProvenance;
  questionCount: number;
  ragStateCounts?: PaperRagStateCounts;
  ragGrouping?: string;
  relativePath: string;
  title: string;
  topic?: string;
  version: string;
}>;

export type PaperSourceSummary =
  | Readonly<{
      source: PaperSource;
      state: 'ready';
    }>
  | Readonly<{
      collection: PaperCollection;
      fileName: string;
      message: string;
      relativePath: string;
      state: 'invalid';
      title: string;
      version: string;
    }>;

export type ReviewMacroKind = 'formula' | 'shared' | 'tip' | 'working';

export type ReviewMacroEntry = Readonly<{
  expanded: string;
  kind: ReviewMacroKind;
  name: string;
  source: string;
}>;

export type ReviewMacroDocument = Readonly<{
  entries: readonly ReviewMacroEntry[];
  fileName: 'expansions.toml';
  rawSource: string;
  repositoryPath: string;
}>;

export type ReviewAssetContext = Readonly<{
  answerIndex?: number;
  paperStem: string;
  questionIndex: number;
  scope: 'answer' | 'question' | 'working';
  sectionIndex: number;
  subquestionIndex?: number;
  subSubquestionIndex?: number;
  workingIndex?: number;
}>;

export type ReviewPaperTablePreparation = Readonly<{
  attributes: Readonly<Record<string, string>>;
  kind: 'paper-table';
  markdown: string;
}>;

export type ReviewPaperImagePreparation = Readonly<{
  attributes: Readonly<Record<string, string>>;
  context: ReviewAssetContext;
  kind: 'paper-image';
}>;

export type ReviewLongDivisionPreparation = Readonly<{
  attributes: Readonly<Record<string, string>>;
  context: ReviewAssetContext;
  kind: 'long-division';
}>;

export type ReviewContentPreparation =
  | ReviewPaperTablePreparation
  | ReviewPaperImagePreparation
  | ReviewLongDivisionPreparation;

export type ReviewContentFieldKind =
  'answer' | 'formula' | 'key' | 'option' | 'question' | 'tip' | 'working';

export type ReviewContentFieldLocator = Readonly<{
  answerIndex?: number;
  itemIndex?: number;
  kind: ReviewContentFieldKind;
  nodeUuid?: string;
  workingIndex?: number;
}>;

export type ReviewContentFieldSource = ReviewContentFieldLocator &
  Readonly<{
    collectionId: PaperCollectionId;
    relativePath: string;
  }>;

export type ReviewContentField = Readonly<{
  context: ReviewAssetContext;
  expanded: string;
  preparations: readonly ReviewContentPreparation[];
  raw: string;
  source?: ReviewContentFieldSource;
}>;

export type ReviewWorking = Readonly<{
  formulas: readonly ReviewContentField[];
  tips: readonly ReviewContentField[];
  working: ReviewContentField;
}>;

export type ReviewAnswer = Readonly<{
  answer: ReviewContentField;
  key: ReviewContentField;
  option: ReviewContentField;
}>;

export type OriginalQuestionSource = Readonly<{
  paperStem?: string;
  questionNumber?: number;
  rawValue: string;
  sectionNumber?: number;
}>;

export type ReviewTargetState = Readonly<{
  contentRag?: string;
  imageIgnored?: readonly 'decorative'[];
  imageNotes?: string;
  imageTypes?: readonly ('generated' | 'screenshot')[];
  legacyComments: string;
  reviewOutcome?: string;
  uuid?: string;
}>;

export type ReviewPaperNode = Readonly<{
  children: readonly ReviewPaperNode[];
  content: Readonly<{
    answers: readonly ReviewAnswer[];
    question: ReviewContentField;
    workings: readonly ReviewWorking[];
  }>;
  depth: 0 | 1 | 2;
  effectiveTags: readonly EffectiveDimensionalTag[];
  explicitInherit: boolean | null;
  explicitTags: readonly string[];
  id: string;
  inheritedTags: readonly EffectiveDimensionalTag[];
  kind: 'question' | 'subquestion' | 'sub-subquestion';
  label: string;
  originalSource?: OriginalQuestionSource;
  questionId?: string;
  reviewSource?: Readonly<{
    collectionId: PaperCollectionId;
    nodeId: string;
    paperMetadata: ReviewPaperMetadata;
    paperTitle: string;
    relativePath: string;
    resultPosition: number;
    sectionLabel: string;
    version: string;
  }>;
  review: Readonly<{
    answer: ReviewTargetState;
    'answer-image': ReviewTargetState;
    question: ReviewTargetState;
    'question-image': ReviewTargetState;
    tags?: ReviewTargetState;
  }>;
  sourceQuestionId?: string;
  uuid?: string;
}>;

export type ReviewPaperMetadata = Readonly<{
  accessTier?: string;
  focusGroups: readonly string[];
  paperId?: string;
  paperRag?: string;
  schoolIds: readonly string[];
  year?: string;
}>;

export type ReviewPaper = Readonly<{
  metadata: ReviewPaperMetadata;
  sections: readonly Readonly<{
    id: string;
    label: string;
    questions: readonly ReviewPaperNode[];
  }>[];
  source: PaperSource;
  title: string;
}>;

export type ContentSearchScope = 'all' | 'answer' | 'question' | 'working';

export type ContentSearchQuery = Readonly<{
  pattern: string;
  scope: ContentSearchScope;
}>;

export type CollectionContentSearchMatch = Readonly<{
  matchingQuestionCount: number;
  matchingQuestionIds: readonly string[];
  matchingQuestionUuids: readonly string[];
  relativePath: string;
}>;

export type CollectionContentSearchResult = Readonly<{
  invalidFileCount: number;
  matches: readonly CollectionContentSearchMatch[];
  scannedFileCount: number;
}>;

export type CorpusQuestionContentSearchMatch = Readonly<{
  matchingNodeIds: readonly string[];
  questionIndex: number;
  relativePath: string;
  sectionIndex: number;
}>;

export type CorpusQuestionContentSearchPage = Readonly<{
  endPosition: number;
  invalidFileCount: number;
  matches: readonly CorpusQuestionContentSearchMatch[];
  nextCursor?: string;
  previousCursor?: string;
  scannedFileCount: number;
  startPosition: number;
}>;

export type CorpusQuestionUuidSearchResult = Readonly<{
  invalidFileCount: number;
  matches: readonly CorpusQuestionContentSearchMatch[];
  missingUuids: readonly string[];
  requestedUuids: readonly string[];
  scannedFileCount: number;
}>;

export type DimensionalFilterSelection = Readonly<
  Record<DimensionalTagAxis, readonly string[]>
>;

export type ReviewStateFilterSide =
  'answer' | 'answer-image' | 'question' | 'question-image' | 'tags';
export type ReviewOutcomeFilterSide = ReviewStateFilterSide;

export type ReviewOutcomeFilterContext = Readonly<{
  values: Readonly<
    Record<
      string,
      Readonly<
        Partial<Record<ReviewOutcomeFilterSide, string | null | undefined>>
      >
    >
  >;
}>;

export type ReviewFilterSelection = DimensionalFilterSelection &
  Readonly<{
    answerRag: readonly string[];
    answerImageRag: readonly string[];
    answerImageReview: readonly string[];
    answerReview: readonly string[];
    questionImageRag: readonly string[];
    questionImageReview: readonly string[];
    questionRag: readonly string[];
    questionReview: readonly string[];
    tagRag: readonly string[];
    tagReview: readonly string[];
  }>;

export type DimensionalFacetOption = Readonly<{
  count: number;
  disabled: boolean;
  selected: boolean;
  value: string;
}>;

export type DimensionalFacet = Readonly<{
  axis: DimensionalTagAxis;
  label: string;
  options: readonly DimensionalFacetOption[];
}>;

export type ReviewStateFacet = Readonly<{
  label: string;
  options: readonly DimensionalFacetOption[];
  parameter:
    | 'answerImageRag'
    | 'answerRag'
    | 'questionImageRag'
    | 'questionRag'
    | 'tagRag';
  side: ReviewStateFilterSide;
}>;

export type ReviewOutcomeFacet = Readonly<{
  label: string;
  options: readonly DimensionalFacetOption[];
  parameter:
    | 'answerImageReview'
    | 'answerReview'
    | 'questionImageReview'
    | 'questionReview'
    | 'tagReview';
  side: ReviewOutcomeFilterSide;
}>;

export type QuestionTreeMatch = Readonly<{
  matchingNodeIds: readonly string[];
  questionId: string;
  sectionId: string;
}>;

export type DimensionalFilterResult = Readonly<{
  contentMatchingNodeIds: readonly string[];
  contentSearchError?: string;
  facets: readonly DimensionalFacet[];
  matchingNodeIds: readonly string[];
  matchingSections: readonly Readonly<{
    id: string;
    label: string;
    questions: readonly ReviewPaperNode[];
  }>[];
  matchingQuestionTreeCount: number;
  matchingQuestionTreeIds: readonly string[];
  questionTreeMatches: readonly QuestionTreeMatch[];
  reviewOutcomeFacets: readonly ReviewOutcomeFacet[];
  selection: ReviewFilterSelection;
  stateFacets: readonly ReviewStateFacet[];
  totalQuestionTreeCount: number;
}>;

export type ContentWorkspaceStatus =
  | Readonly<{
      assetsPackage: '@rtq/maths-assets';
      papersPackage: '@rtq/papers';
      source: 'rtq-content';
      state: 'ready';
    }>
  | Readonly<{
      message: string;
      source: 'rtq-content';
      state: 'unavailable';
    }>;
