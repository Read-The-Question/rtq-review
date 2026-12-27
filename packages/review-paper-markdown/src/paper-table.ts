import type { Data, Parent, Root, RootContent } from "mdast";
import type { Plugin } from "unified";

import type { PAPER_STRUCTURED_TABLE_CELL_TONES } from "./paper-structured-table.ts";

export const PAPER_TABLE_DENSITIES = ["compact", "regular", "roomy"] as const;
export const PAPER_TABLE_GRIDS = [
  "axes",
  "framed",
  "framed-rows",
  "framed-columns",
  "horizontal",
  "interior",
  "none",
  "outline",
  "rows",
  "vertical",
] as const;
export const PAPER_TABLE_CELL_ALIGNS = ["center", "left", "right"] as const;
export const PAPER_TABLE_WIDTHS = ["fit", "full"] as const;
export const PAPER_TABLE_ALIGNS = ["start", "center", "end"] as const;
export const PAPER_TABLE_COLUMN_HEADERS = ["first-row", "none"] as const;
/**
 * content: each column is as wide as its content (the browser's auto layout).
 * equal: every column takes the widest column's width, for grids and number
 * rows whose columns are read as a set.
 */
export const PAPER_TABLE_COLUMN_WIDTHS = ["content", "equal"] as const;
/**
 * density sets both padding axes. horizontalDensity and verticalDensity each
 * override one axis: inline padding (column gaps) and block padding (row
 * height). Unset follows density. tight is narrower than any density and keeps
 * a compact outer edge.
 */
export const PAPER_TABLE_HORIZONTAL_DENSITIES = [
  "tight",
  "compact",
  "regular",
  "roomy",
] as const;
export const PAPER_TABLE_VERTICAL_DENSITIES = PAPER_TABLE_DENSITIES;
export const PAPER_TABLE_ROW_HEADERS = ["none", "first-column"] as const;
/** Intent, not a font weight: strong maps to semibold in paper-table.css. */
export const PAPER_TABLE_ROW_HEADER_WEIGHTS = ["normal", "strong"] as const;
export const PAPER_TABLE_BLANK_CORNERS = ["ruled", "open"] as const;
export const PAPER_TABLE_FIRST_COLUMN_START_PADDINGS = [
  "default",
  "none",
] as const;
export const PAPER_TABLE_INDENTS = ["none", "sm", "md"] as const;
export const PAPER_TABLE_TOTALS = ["row", "column", "both"] as const;

export const PAPER_TABLE_PROP_VALUES = {
  align: PAPER_TABLE_ALIGNS,
  blankCorner: PAPER_TABLE_BLANK_CORNERS,
  cellAlign: PAPER_TABLE_CELL_ALIGNS,
  columnHeaders: PAPER_TABLE_COLUMN_HEADERS,
  columnWidths: PAPER_TABLE_COLUMN_WIDTHS,
  density: PAPER_TABLE_DENSITIES,
  firstColumnStartPadding: PAPER_TABLE_FIRST_COLUMN_START_PADDINGS,
  grid: PAPER_TABLE_GRIDS,
  horizontalDensity: PAPER_TABLE_HORIZONTAL_DENSITIES,
  indent: PAPER_TABLE_INDENTS,
  rowHeaderWeight: PAPER_TABLE_ROW_HEADER_WEIGHTS,
  rowHeaders: PAPER_TABLE_ROW_HEADERS,
  totals: PAPER_TABLE_TOTALS,
  verticalDensity: PAPER_TABLE_VERTICAL_DENSITIES,
  width: PAPER_TABLE_WIDTHS,
} as const;

export type PaperTablePropName = keyof typeof PAPER_TABLE_PROP_VALUES;
export type PaperTablePropValue<Name extends PaperTablePropName> =
  (typeof PAPER_TABLE_PROP_VALUES)[Name][number];
/**
 * Props whose default depends on the voice of the field the table sits in.
 * They have no fixed default: an unset value is not emitted, so the CSS picks
 * the voice default (framed in a question, horizontal everywhere else).
 */
export type PaperTableVoiceDefaultPropName = "grid";
/**
 * Props with no default: an unset totals means the table has none, and an
 * unset horizontalDensity or verticalDensity follows density.
 */
export type PaperTableOptionalPropName =
  "horizontalDensity" | "totals" | "verticalDensity";
export type PaperTableFixedDefaultPropName = Exclude<
  PaperTablePropName,
  PaperTableVoiceDefaultPropName | PaperTableOptionalPropName
>;
export type PaperTableConfig = {
  [Name in PaperTableFixedDefaultPropName]: PaperTablePropValue<Name>;
} & {
  [
    Name in PaperTableVoiceDefaultPropName | PaperTableOptionalPropName
  ]?: PaperTablePropValue<Name>;
};

export const PAPER_TABLE_DEFAULTS = {
  align: "start",
  blankCorner: "ruled",
  cellAlign: "center",
  columnHeaders: "first-row",
  columnWidths: "content",
  density: "roomy",
  firstColumnStartPadding: "default",
  indent: "none",
  rowHeaderWeight: "normal",
  rowHeaders: "none",
  width: "fit",
} as const satisfies {
  [Name in PaperTableFixedDefaultPropName]: PaperTablePropValue<Name>;
};

/**
 * Values retired by the 04 renames (web PRD T7). They are rejected like any
 * other unknown value; this map only lets the error name the replacement.
 */
export const PAPER_TABLE_RETIRED_VALUES = {
  density: { default: "regular" },
  tone: { muted: "blocked" },
} as const satisfies {
  density: Record<string, PaperTablePropValue<"density">>;
  tone: Record<string, (typeof PAPER_STRUCTURED_TABLE_CELL_TONES)[number]>;
};

export const PAPER_TABLE_PROP_NAMES = Object.keys(
  PAPER_TABLE_PROP_VALUES,
) as PaperTablePropName[];

/**
 * PaperTable's answer mark (04 §5). Positions count body rows and columns
 * from 1, after header semantics apply. answerRow takes one row or an
 * ascending list of rows, for a question that selects several candidates;
 * answerCell takes one cell, or a list of cells in reading order for a
 * question with several blanks in one table.
 */
export const PAPER_TABLE_ANSWER_PROP_FORMATS = {
  answerCell:
    '"<body row>,<column>", each counted from 1, or a list in reading order joined by semicolons such as "4,1;4,4;5,2"',
  answerRow:
    '"<body row>" or an ascending comma-separated list such as "1,4,5", counted from 1',
} as const;

export type PaperTableAnswerPropName =
  keyof typeof PAPER_TABLE_ANSWER_PROP_FORMATS;

/** One answer cell, by body row and column, each counted from 1. */
export type PaperTableAnswerCell = Readonly<{ column: number; row: number }>;

/**
 * answerRow gives one or more rows; answerCell gives one or more cells, and
 * rows lists the body row of each cell.
 */
export type PaperTableAnswerPosition = {
  cells?: readonly PaperTableAnswerCell[];
  rows: readonly number[];
};

export const PAPER_TABLE_ANSWER_PROP_NAMES = Object.keys(
  PAPER_TABLE_ANSWER_PROP_FORMATS,
) as PaperTableAnswerPropName[];

const PAPER_TABLE_ANSWER_PROP_PATTERNS = {
  answerCell: /^[1-9]\d*,[1-9]\d*(?:;[1-9]\d*,[1-9]\d*)*$/,
  answerRow: /^[1-9]\d*(?:,[1-9]\d*)*$/,
} as const satisfies Record<PaperTableAnswerPropName, RegExp>;

export function isPaperTableAnswerPropName(
  value: string,
): value is PaperTableAnswerPropName {
  return Object.hasOwn(PAPER_TABLE_ANSWER_PROP_FORMATS, value);
}

/**
 * Returns undefined for a malformed value, including an answerRow list that
 * repeats a row or is not in ascending order, and an answerCell list that
 * repeats a cell or is not in reading order (by row, then column).
 */
export function parsePaperTableAnswerPosition(
  name: PaperTableAnswerPropName,
  value: string,
): PaperTableAnswerPosition | undefined {
  const match = PAPER_TABLE_ANSWER_PROP_PATTERNS[name].exec(value);
  if (!match) return undefined;
  if (name === "answerCell") {
    const cells = value.split(";").map((cell) => {
      const [row, column] = cell.split(",").map(Number);
      return { column, row };
    });
    const inReadingOrder = cells.every(
      (cell, index) =>
        index === 0 ||
        cell.row > cells[index - 1].row ||
        (cell.row === cells[index - 1].row &&
          cell.column > cells[index - 1].column),
    );
    return inReadingOrder
      ? { cells, rows: cells.map((cell) => cell.row) }
      : undefined;
  }
  const rows = value.split(",").map(Number);
  const ascending = rows.every(
    (row, index) => index === 0 || row > rows[index - 1],
  );
  return ascending ? { rows } : undefined;
}

export const PAPER_TABLE_MARKS = ["answer"] as const;
export type PaperTableMark = (typeof PAPER_TABLE_MARKS)[number];

export function isPaperTableMark(value: unknown): value is PaperTableMark {
  return (
    typeof value === "string" &&
    (PAPER_TABLE_MARKS as readonly string[]).includes(value)
  );
}

/**
 * Visually hidden text that carries each meaning to assistive tech. Cells
 * without a meaning get none; screen readers announce an empty one as blank.
 */
export const PAPER_TABLE_HIDDEN_TEXT = {
  answerCell: "Answer cell",
  answerRow: "Answer row",
  blocked: "shaded",
  shaded: "shaded",
} as const;

const SUPPORTED_PROP_NAMES = [
  ...PAPER_TABLE_PROP_NAMES,
  ...PAPER_TABLE_ANSWER_PROP_NAMES,
].join(", ");

function paperTableDefault(name: PaperTablePropName): string | undefined {
  return Object.hasOwn(PAPER_TABLE_DEFAULTS, name)
    ? PAPER_TABLE_DEFAULTS[name as PaperTableFixedDefaultPropName]
    : undefined;
}

/** Returns `"<old>" was renamed to "<new>"; ` for a retired value, else "". */
export function describePaperTableRetiredValue(
  name: string,
  value: unknown,
): string {
  const retired: Readonly<Record<string, string>> | undefined =
    PAPER_TABLE_RETIRED_VALUES[name as keyof typeof PAPER_TABLE_RETIRED_VALUES];
  return typeof value === "string" && retired && Object.hasOwn(retired, value)
    ? `${JSON.stringify(value)} was renamed to ${JSON.stringify(retired[value])}; `
    : "";
}

type AstPoint = Readonly<{ column?: number; line?: number }>;
type AstNode = {
  attributes?: unknown[];
  children?: unknown[];
  data?: Data & Readonly<{ hProperties?: Readonly<Record<string, unknown>> }>;
  name?: unknown;
  position?: Readonly<{ start?: AstPoint }>;
  properties?: Record<string, unknown>;
  tagName?: unknown;
  type: string;
  value?: unknown;
};
type PaperTableAttribute = Readonly<{
  name: PaperTablePropName;
  node: AstNode;
  value: string;
}>;
type PaperTableAnswerAttribute = Readonly<{
  name: PaperTableAnswerPropName;
  node: AstNode;
  position: PaperTableAnswerPosition;
  value: string;
}>;
type PaperTableAttributes = Readonly<{
  answers: PaperTableAnswerAttribute[];
  props: PaperTableAttribute[];
}>;
type MarkdownFence = Readonly<{ character: "`" | "~"; length: number }>;

const MARKDOWN_FENCE = /^ {0,3}(`{3,}|~{3,})/;
const PAPER_TABLE_TAG = /<\/?PaperTable\b[^>\r\n]*(?:>|$)/g;
const PAPER_TABLE_TOKEN = /<\/?PaperTable\b/;
const PAPER_STRUCTURED_TABLE_TOKEN = /<PaperViewStructuredTable\b/;

function isAstNode(value: unknown): value is AstNode {
  return (
    value !== null &&
    typeof value === "object" &&
    "type" in value &&
    typeof value.type === "string"
  );
}

function isParent(node: AstNode): node is AstNode & Parent {
  return Array.isArray(node.children);
}

function isPaperTable(node: AstNode): boolean {
  return (
    (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") &&
    node.name === "PaperTable"
  );
}

function isElement(node: unknown, tagName?: string): node is AstNode {
  return (
    isAstNode(node) &&
    node.type === "element" &&
    typeof node.tagName === "string" &&
    (tagName === undefined || node.tagName === tagName)
  );
}

function isTableNode(node: unknown): node is AstNode {
  return isAstNode(node) && node.type === "table";
}

function isTableCell(node: unknown): node is AstNode {
  return isAstNode(node) && node.type === "tableCell";
}

function throwPaperTableError(message: string, node: AstNode): never {
  throw Object.assign(new Error(message), {
    column: node.position?.start?.column,
    line: node.position?.start?.line,
    ruleId: "paper-table-authoring",
    source: "rtq-paper-table",
  });
}

export function isPaperTablePropName(
  value: string,
): value is PaperTablePropName {
  return Object.hasOwn(PAPER_TABLE_PROP_VALUES, value);
}

export function isPaperTablePropValue<Name extends PaperTablePropName>(
  name: Name,
  value: unknown,
): value is PaperTablePropValue<Name> {
  return (
    typeof value === "string" &&
    (PAPER_TABLE_PROP_VALUES[name] as readonly string[]).includes(value)
  );
}

function getAttributeForm(attribute: AstNode): string {
  if (attribute.type === "mdxJsxExpressionAttribute") {
    return "spread or expression attribute";
  }
  if (attribute.type !== "mdxJsxAttribute") {
    return `unsupported ${attribute.type} attribute`;
  }
  if (attribute.value === null || attribute.value === undefined) {
    return "boolean attribute";
  }
  if (typeof attribute.value === "object") {
    return "expression-valued attribute";
  }
  return `${typeof attribute.value}-valued attribute`;
}

function describeAllowedValues(
  name: PaperTablePropName | PaperTableAnswerPropName,
): string {
  return isPaperTableAnswerPropName(name)
    ? `expected ${PAPER_TABLE_ANSWER_PROP_FORMATS[name]}`
    : `allowed values: ${PAPER_TABLE_PROP_VALUES[name].join(", ")}`;
}

function getPaperTableAttributes(node: AstNode): PaperTableAttributes {
  const answers: PaperTableAnswerAttribute[] = [];
  const props: PaperTableAttribute[] = [];
  const seenNames = new Set<string>();

  for (const rawAttribute of node.attributes ?? []) {
    if (!isAstNode(rawAttribute)) {
      throwPaperTableError(
        `PaperTable received an unsupported attribute form; supported props: ${SUPPORTED_PROP_NAMES}.`,
        node,
      );
    }
    if (
      rawAttribute.type !== "mdxJsxAttribute" ||
      typeof rawAttribute.name !== "string"
    ) {
      throwPaperTableError(
        `PaperTable received ${getAttributeForm(rawAttribute)}; only static quoted-string props are supported: ${SUPPORTED_PROP_NAMES}.`,
        rawAttribute,
      );
    }

    const name = rawAttribute.name;
    if (!isPaperTablePropName(name) && !isPaperTableAnswerPropName(name)) {
      throwPaperTableError(
        `PaperTable prop ${JSON.stringify(name)} is unsupported; supported props: ${SUPPORTED_PROP_NAMES}.`,
        rawAttribute,
      );
    }
    if (seenNames.has(name)) {
      throwPaperTableError(
        `PaperTable prop ${JSON.stringify(name)} must be authored once; received a duplicate attribute.`,
        rawAttribute,
      );
    }
    seenNames.add(name);

    const allowedValues = describeAllowedValues(name);
    if (typeof rawAttribute.value !== "string") {
      throwPaperTableError(
        `PaperTable prop ${JSON.stringify(name)} must use a static quoted string; received ${getAttributeForm(rawAttribute)}; ${allowedValues}.`,
        rawAttribute,
      );
    }

    const value = rawAttribute.value;
    if (isPaperTableAnswerPropName(name)) {
      const position = parsePaperTableAnswerPosition(name, value);
      if (!position) {
        throwPaperTableError(
          `PaperTable prop ${JSON.stringify(name)} received ${JSON.stringify(value)}; ${allowedValues}.`,
          rawAttribute,
        );
      }
      answers.push({ name, node: rawAttribute, position, value });
      continue;
    }

    if (!isPaperTablePropValue(name, value)) {
      throwPaperTableError(
        `PaperTable prop ${JSON.stringify(name)} received ${JSON.stringify(value)}; ${describePaperTableRetiredValue(name, value)}${allowedValues}.`,
        rawAttribute,
      );
    }
    props.push({ name, node: rawAttribute, value });
  }

  return { answers, props };
}

function resolvePaperTableConfig(
  attributes: readonly PaperTableAttribute[],
): PaperTableConfig {
  const authored = Object.fromEntries(
    attributes.map(({ name, value }) => [name, value]),
  ) as Partial<Record<PaperTablePropName, string>>;
  return Object.fromEntries(
    PAPER_TABLE_PROP_NAMES.map((name) => [
      name,
      authored[name] ?? paperTableDefault(name),
    ]),
  ) as PaperTableConfig;
}

function getOnlyDirectTable(node: AstNode): AstNode {
  const significantChildren = (node.children ?? []).filter(
    (child) =>
      !(
        isAstNode(child) &&
        child.type === "text" &&
        typeof child.value === "string" &&
        child.value.trim() === ""
      ),
  );
  if (
    significantChildren.length !== 1 ||
    !isTableNode(significantChildren[0])
  ) {
    throwPaperTableError(
      "PaperTable requires exactly one direct GFM table child.",
      node,
    );
  }
  return significantChildren[0];
}

function isEmptyAuthoredCell(node: AstNode): boolean {
  return (node.children ?? []).every(
    (child) =>
      isAstNode(child) &&
      child.type === "text" &&
      typeof child.value === "string" &&
      child.value.trim() === "",
  );
}

function validateBlankCorner(
  table: AstNode,
  config: PaperTableConfig,
  attributes: readonly PaperTableAttribute[],
  owner: AstNode,
): void {
  if (config.blankCorner !== "open") return;
  const blankCornerNode =
    attributes.find(({ name }) => name === "blankCorner")?.node ?? owner;
  if (
    config.columnHeaders !== "first-row" ||
    config.rowHeaders !== "first-column"
  ) {
    throwPaperTableError(
      'PaperTable prop "blankCorner" received "open"; open requires columnHeaders="first-row" and rowHeaders="first-column".',
      blankCornerNode,
    );
  }
  const firstRow = table.children?.[0];
  const firstCell = isAstNode(firstRow) ? firstRow.children?.[0] : undefined;
  if (!isTableCell(firstCell) || !isEmptyAuthoredCell(firstCell)) {
    throwPaperTableError(
      'PaperTable prop "blankCorner" received "open", but the first column-header cell contains authored content.',
      blankCornerNode,
    );
  }
}

function validateRowHeaderWeight(
  config: PaperTableConfig,
  attributes: readonly PaperTableAttribute[],
  owner: AstNode,
): void {
  if (
    config.rowHeaderWeight !== "strong" ||
    config.rowHeaders === "first-column"
  ) {
    return;
  }
  throwPaperTableError(
    'PaperTable prop "rowHeaderWeight" received "strong"; strong requires rowHeaders="first-column", because there are no row labels to weigh.',
    attributes.find(({ name }) => name === "rowHeaderWeight")?.node ?? owner,
  );
}

function getMdastBodyRows(
  table: AstNode,
  columnHeaders: PaperTableConfig["columnHeaders"],
): AstNode[] {
  const rows = (table.children ?? []).filter(isAstNode);
  return columnHeaders === "first-row" ? rows.slice(1) : rows;
}

/** GFM renders every row at the delimiter row's width. */
function getMdastColumnCount(table: AstNode): number {
  const align = (table as { align?: unknown }).align;
  return Array.isArray(align) ? align.length : 0;
}

export function getPaperTableTotalsCountError(
  totals: PaperTablePropValue<"totals">,
  bodyRowCount: number,
  columnCount: number,
): string | undefined {
  if (totals !== "column" && bodyRowCount < 2) {
    return `a totals row needs at least two body rows; the body has ${bodyRowCount}.`;
  }
  if (totals !== "row" && columnCount < 2) {
    return `a totals column needs at least two columns; the table has ${columnCount}.`;
  }
  return undefined;
}

function validateTotals(
  table: AstNode,
  config: PaperTableConfig,
  attributes: readonly PaperTableAttribute[],
  owner: AstNode,
): void {
  if (!config.totals) return;
  const reason = getPaperTableTotalsCountError(
    config.totals,
    getMdastBodyRows(table, config.columnHeaders).length,
    getMdastColumnCount(table),
  );
  if (reason) {
    throwPaperTableError(
      `PaperTable prop "totals" received ${JSON.stringify(config.totals)}, but ${reason}`,
      attributes.find(({ name }) => name === "totals")?.node ?? owner,
    );
  }
}

function validateAnswerMark(
  table: AstNode,
  config: PaperTableConfig,
  answers: readonly PaperTableAnswerAttribute[],
): PaperTableAnswerAttribute | undefined {
  if (answers.length === 0) return undefined;
  if (answers.length > 1) {
    throwPaperTableError(
      "PaperTable allows one answer mark; received both answerRow and answerCell. Mark the rows or the cell, not both.",
      answers[1].node,
    );
  }

  const [answer] = answers;
  const bodyRowCount = getMdastBodyRows(table, config.columnHeaders).length;
  if (answer.position.rows.some((row) => row > bodyRowCount)) {
    throwPaperTableError(
      `PaperTable prop ${JSON.stringify(answer.name)} received ${JSON.stringify(answer.value)}, but the table body has ${bodyRowCount} row${bodyRowCount === 1 ? "" : "s"}.`,
      answer.node,
    );
  }
  const columnCount = getMdastColumnCount(table);
  const outsideCell = answer.position.cells?.find(
    (cell) => cell.column > columnCount,
  );
  if (outsideCell) {
    throwPaperTableError(
      `PaperTable prop "answerCell" received ${JSON.stringify(answer.value)}, but body row ${outsideCell.row} has ${columnCount} column${columnCount === 1 ? "" : "s"}.`,
      answer.node,
    );
  }
  return answer;
}

function configurePaperTable(node: AstNode): AstNode {
  const { answers, props: attributes } = getPaperTableAttributes(node);
  const config = resolvePaperTableConfig(attributes);
  const table = getOnlyDirectTable(node);
  validateBlankCorner(table, config, attributes, node);
  validateRowHeaderWeight(config, attributes, node);
  validateTotals(table, config, attributes, node);
  const answer = validateAnswerMark(table, config, answers);

  const existingData = table.data ?? {};
  const existingProperties = existingData.hProperties ?? {};
  table.data = {
    ...existingData,
    hProperties: {
      ...existingProperties,
      "data-align": config.align,
      ...(answer
        ? {
            [answer.name === "answerRow"
              ? "data-answer-row"
              : "data-answer-cell"]: answer.value,
          }
        : {}),
      "data-blank-corner": config.blankCorner,
      "data-cell-align": config.cellAlign,
      ...(attributes.some(({ name }) => name === "cellAlign")
        ? { "data-cell-align-authored": "" }
        : {}),
      "data-column-headers": config.columnHeaders,
      "data-column-widths": config.columnWidths,
      "data-density": config.density,
      "data-first-column-start-padding": config.firstColumnStartPadding,
      ...(config.grid === undefined ? {} : { "data-grid": config.grid }),
      ...(config.horizontalDensity === undefined
        ? {}
        : { "data-horizontal-density": config.horizontalDensity }),
      "data-indent": config.indent,
      "data-paper-table": "",
      "data-row-header-weight": config.rowHeaderWeight,
      "data-row-headers": config.rowHeaders,
      ...(config.totals === undefined ? {} : { "data-totals": config.totals }),
      ...(config.verticalDensity === undefined
        ? {}
        : { "data-vertical-density": config.verticalDensity }),
      "data-width": config.width,
    },
  };
  return table;
}

function transformPaperTableChildren(parent: AstNode & Parent): void {
  for (let index = 0; index < parent.children.length; index += 1) {
    const child = parent.children[index] as RootContent;
    if (!isAstNode(child)) continue;
    if (isPaperTable(child)) {
      const table = configurePaperTable(child);
      parent.children[index] = table as RootContent;
      if (isParent(table)) transformPaperTableChildren(table);
      continue;
    }
    if (isParent(child)) transformPaperTableChildren(child);
  }
}

export const remarkPaperTable: Plugin<[], Root> = () => (tree) => {
  transformPaperTableChildren(tree as AstNode & Parent);
};

function getDirectElement(node: AstNode, tagName: string): AstNode | undefined {
  return (node.children ?? []).find((child) => isElement(child, tagName)) as
    AstNode | undefined;
}

function getDirectElements(node: AstNode, tagName: string): AstNode[] {
  return (node.children ?? []).filter((child) =>
    isElement(child, tagName),
  ) as AstNode[];
}

function getProperties(node: AstNode): Record<string, unknown> {
  node.properties ??= {};
  return node.properties;
}

function getDataProperty(node: AstNode, name: string): unknown {
  const properties = getProperties(node);
  const camelName = `data${name
    .split("-")
    .map((part) => `${part[0]?.toUpperCase() ?? ""}${part.slice(1)}`)
    .join("")}`;
  return properties[`data-${name}`] ?? properties[camelName];
}

function hasDataProperty(node: AstNode, name: string): boolean {
  const properties = getProperties(node);
  const camelName = `data${name
    .split("-")
    .map((part) => `${part[0]?.toUpperCase() ?? ""}${part.slice(1)}`)
    .join("")}`;
  return (
    Object.hasOwn(properties, `data-${name}`) ||
    Object.hasOwn(properties, camelName)
  );
}

function deleteDataProperty(node: AstNode, name: string): void {
  const properties = getProperties(node);
  const camelName = `data${name
    .split("-")
    .map((part) => `${part[0]?.toUpperCase() ?? ""}${part.slice(1)}`)
    .join("")}`;
  delete properties[`data-${name}`];
  delete properties[camelName];
}

function getHeaderRow(table: AstNode): AstNode | undefined {
  const tableHead = getDirectElement(table, "thead");
  return tableHead && getDirectElement(tableHead, "tr");
}

function applyColumnHeaderSemantics(
  table: AstNode,
  columnHeaders: PaperTableConfig["columnHeaders"],
  blankCorner: PaperTableConfig["blankCorner"],
): void {
  const tableHead = getDirectElement(table, "thead");
  const headerRow = getHeaderRow(table);
  if (!tableHead || !headerRow) return;

  if (columnHeaders === "first-row") {
    for (const [index, cell] of getDirectElements(headerRow, "th").entries()) {
      if (blankCorner === "open" && index === 0) {
        delete getProperties(cell).scope;
      } else {
        getProperties(cell).scope = "col";
      }
    }
    return;
  }

  for (const cell of getDirectElements(headerRow, "th")) {
    cell.tagName = "td";
    delete getProperties(cell).scope;
  }
  const tableChildren = table.children ?? [];
  const tableHeadIndex = tableChildren.indexOf(tableHead);
  let tableBody = getDirectElement(table, "tbody");
  if (tableBody) {
    tableChildren.splice(tableHeadIndex, 1);
    tableBody.children ??= [];
    tableBody.children.unshift(headerRow);
  } else {
    tableBody = {
      children: [headerRow],
      properties: {},
      tagName: "tbody",
      type: "element",
    };
    tableChildren.splice(tableHeadIndex, 1, tableBody);
  }
}

function applyRowHeaderSemantics(
  table: AstNode,
  rowHeaders: PaperTableConfig["rowHeaders"],
): void {
  if (rowHeaders === "none") return;
  const tableBody = getDirectElement(table, "tbody");
  if (!tableBody) return;
  for (const row of getDirectElements(tableBody, "tr")) {
    const firstCell = getDirectElement(row, "td");
    if (!firstCell) continue;
    firstCell.tagName = "th";
    getProperties(firstCell).scope = "row";
  }
}

function resolvedDataValue(
  table: AstNode,
  name: PaperTablePropName,
): string | undefined {
  const propertyName = name.replace(
    /[A-Z]/g,
    (letter) => `-${letter.toLowerCase()}`,
  );
  const value = getDataProperty(table, propertyName);
  return isPaperTablePropValue(name, value) ? value : paperTableDefault(name);
}

function directDataValue(table: AstNode, name: PaperTablePropName): unknown {
  const propertyName = name.replace(
    /[A-Z]/g,
    (letter) => `-${letter.toLowerCase()}`,
  );
  return getDataProperty(table, propertyName) ?? paperTableDefault(name);
}

function getRowCells(row: AstNode): AstNode[] {
  return (row.children ?? []).filter(
    (child): child is AstNode =>
      isElement(child, "td") || isElement(child, "th"),
  );
}

function getOwnRows(table: AstNode): AstNode[] {
  return ["thead", "tbody", "tfoot"].flatMap((section) =>
    getDirectElements(table, section).flatMap((group) =>
      getDirectElements(group, "tr"),
    ),
  );
}

function applyAnswerMark(table: AstNode): void {
  const answerRow = getDataProperty(table, "answer-row");
  const answerCell = getDataProperty(table, "answer-cell");
  const position =
    typeof answerRow === "string"
      ? parsePaperTableAnswerPosition("answerRow", answerRow)
      : typeof answerCell === "string"
        ? parsePaperTableAnswerPosition("answerCell", answerCell)
        : undefined;
  if (!position) return;

  const tableBody = getDirectElement(table, "tbody");
  if (!tableBody) return;
  const bodyRows = getDirectElements(tableBody, "tr");
  if (position.cells === undefined) {
    for (const rowNumber of position.rows) {
      const row = bodyRows[rowNumber - 1];
      if (row) getProperties(row).dataMark = "answer";
    }
    return;
  }
  for (const { column, row: rowNumber } of position.cells) {
    const row = bodyRows[rowNumber - 1];
    const cell = row && getRowCells(row)[column - 1];
    if (cell) getProperties(cell).dataMark = "answer";
  }
}

function prependHiddenText(cell: AstNode, text: string): void {
  // The trailing space keeps the hidden words apart from the cell's own
  // content when assistive tech joins them; it collapses visually.
  cell.children = [
    {
      children: [{ type: "text", value: text }],
      properties: { dataPaperTableHiddenText: "" },
      tagName: "span",
      type: "element",
    },
    { type: "text", value: " " },
    ...(cell.children ?? []),
  ];
}

/**
 * Words for each meaning, in the order the web components render them:
 * "Answer cell", then the fill ("shaded" or the swatch's colour name), then
 * the row's "Answer row", then content. Each word is prepended, so the
 * calls run in reverse.
 */
function addMeaningHiddenText(table: AstNode): void {
  for (const row of getOwnRows(table)) {
    const cells = getRowCells(row);
    if (getDataProperty(row, "mark") === "answer" && cells[0]) {
      prependHiddenText(cells[0], PAPER_TABLE_HIDDEN_TEXT.answerRow);
    }
    for (const cell of cells) {
      const tone = getDataProperty(cell, "tone");
      const swatch = getDataProperty(cell, "swatch");
      if (tone === "shaded" || tone === "blocked") {
        prependHiddenText(cell, PAPER_TABLE_HIDDEN_TEXT[tone]);
      } else if (typeof swatch === "string" && swatch) {
        prependHiddenText(cell, swatch.replace("-", " "));
      }
      if (getDataProperty(cell, "mark") === "answer") {
        prependHiddenText(cell, PAPER_TABLE_HIDDEN_TEXT.answerCell);
      }
    }
  }
}

function getRowColumnCount(row: AstNode): number {
  return getRowCells(row).reduce((count, cell) => {
    const span = Number(getProperties(cell).colSpan ?? 1);
    return count + (Number.isInteger(span) && span > 0 ? span : 1);
  }, 0);
}

/** The widest row's cell count, with colSpan, across the table's sections. */
function countHastTableColumns(node: AstNode): number {
  let count = 0;
  for (const child of node.children ?? []) {
    if (!isAstNode(child) || isElement(child, "caption")) continue;
    count = Math.max(
      count,
      isElement(child, "tr")
        ? getRowColumnCount(child)
        : countHastTableColumns(child),
    );
  }
  return count;
}

/**
 * columnWidths="equal" gives every column the same share of the table, as
 * the RTQ web runtime does: one col per column after any caption, and the
 * count on the table for paper-table.css. The table stays auto-layout, so fit
 * stays fit and full shares the full width equally.
 */
function applyEqualColumns(table: AstNode, columnCount: number): void {
  const children = table.children ?? [];
  const firstContent = children.findIndex(
    (child) => isElement(child) && !isElement(child, "caption"),
  );
  children.splice(firstContent === -1 ? children.length : firstContent, 0, {
    children: Array.from({ length: columnCount }, () => ({
      children: [],
      properties: {},
      tagName: "col",
      type: "element",
    })),
    properties: { dataSlot: "paper-table-columns" },
    tagName: "colgroup",
    type: "element",
  });
  table.children = children;
  const properties = getProperties(table);
  const style =
    typeof properties.style === "string"
      ? properties.style.trim().replace(/;$/, "")
      : "";
  properties.style = [style, `--rtq-paper-table-column-count: ${columnCount}`]
    .filter(Boolean)
    .join("; ");
}

function prepareHastTable(table: AstNode): AstNode {
  const configured = hasDataProperty(table, "paper-table");
  const structured = hasDataProperty(table, "paper-structured-table");
  const gfmConfig = Object.fromEntries(
    PAPER_TABLE_PROP_NAMES.map((name) => [
      name,
      resolvedDataValue(table, name),
    ]),
  ) as PaperTableConfig;
  const renderConfig = structured
    ? Object.fromEntries(
        PAPER_TABLE_PROP_NAMES.map((name) => [
          name,
          directDataValue(table, name),
        ]),
      )
    : gfmConfig;
  const cellAlignAuthored = hasDataProperty(table, "cell-align-authored");
  const borderModel = getDataProperty(table, "border-model");
  const cellBorder = getDataProperty(table, "cell-border");

  if (configured && !structured) {
    applyColumnHeaderSemantics(
      table,
      gfmConfig.columnHeaders,
      gfmConfig.blankCorner,
    );
    applyRowHeaderSemantics(table, gfmConfig.rowHeaders);
    applyAnswerMark(table);
  }
  addMeaningHiddenText(table);
  const equalColumnCount =
    renderConfig.columnWidths === "equal" ? countHastTableColumns(table) : 0;
  if (equalColumnCount > 0) applyEqualColumns(table, equalColumnCount);

  for (const name of [
    "align",
    "answer-cell",
    "answer-row",
    "blank-corner",
    "border-model",
    "cell-border",
    "cell-align",
    "cell-align-authored",
    "column-headers",
    "column-widths",
    "density",
    "first-column-start-padding",
    "grid",
    "horizontal-density",
    "indent",
    "paper-table",
    "paper-structured-table",
    "row-header-weight",
    "row-headers",
    "totals",
    "vertical-density",
    "width",
  ]) {
    deleteDataProperty(table, name);
  }

  return {
    children: [table],
    properties: {
      className: ["rtq-paper-table"],
      dataAlign: renderConfig.align,
      dataBlankCorner: renderConfig.blankCorner,
      ...(structured
        ? {
            dataBorderModel: borderModel ?? "table",
            ...((borderModel ?? "table") === "cells"
              ? { dataCellBorder: cellBorder ?? "all" }
              : {}),
          }
        : {}),
      dataCellAlign: renderConfig.cellAlign,
      ...(cellAlignAuthored ? { dataCellAlignAuthored: "" } : {}),
      ...(equalColumnCount > 0 ? { dataColumnWidths: "equal" } : {}),
      dataDensity: renderConfig.density,
      dataFirstColumnStartPadding: renderConfig.firstColumnStartPadding,
      ...(renderConfig.grid === undefined
        ? {}
        : { dataGrid: renderConfig.grid }),
      ...(renderConfig.horizontalDensity === undefined
        ? {}
        : { dataHorizontalDensity: renderConfig.horizontalDensity }),
      dataIndent: renderConfig.indent,
      ...(configured || structured ? { dataPaperTable: "" } : {}),
      ...(renderConfig.rowHeaderWeight === "strong"
        ? { dataRowHeaderWeight: "strong" }
        : {}),
      ...(renderConfig.totals === undefined
        ? {}
        : { dataTotals: renderConfig.totals }),
      ...(renderConfig.verticalDensity === undefined
        ? {}
        : { dataVerticalDensity: renderConfig.verticalDensity }),
      dataWidth: renderConfig.width,
    },
    tagName: "div",
    type: "element",
  };
}

function transformHastTables(parent: AstNode): void {
  if (!Array.isArray(parent.children)) return;
  for (let index = 0; index < parent.children.length; index += 1) {
    const child = parent.children[index];
    if (!isAstNode(child)) continue;
    if (isElement(child, "table")) {
      transformHastTables(child);
      parent.children[index] = prepareHastTable(child);
      continue;
    }
    transformHastTables(child);
  }
}

export function rehypePaperTable() {
  return (tree: unknown): void => {
    if (isAstNode(tree)) transformHastTables(tree);
  };
}

function openingFence(value: string): MarkdownFence | undefined {
  const match = value.match(MARKDOWN_FENCE);
  return match
    ? {
        character: match[1][0] as MarkdownFence["character"],
        length: match[1].length,
      }
    : undefined;
}

function closesFence(value: string, fence: MarkdownFence): boolean {
  return new RegExp(`^ {0,3}${fence.character}{${fence.length},}[ \\t]*$`).test(
    value,
  );
}

function hasActiveToken(markdown: string, token: RegExp): boolean {
  const lines = markdown.match(/.*(?:\r\n|\n|$)/g)?.filter(Boolean) ?? [];
  let fence: MarkdownFence | undefined;
  for (const line of lines) {
    const content = line.replace(/\r?\n$/, "");
    if (fence) {
      if (closesFence(content, fence)) fence = undefined;
      continue;
    }
    const nextFence = openingFence(content);
    if (nextFence) {
      fence = nextFence;
    } else if (token.test(content)) {
      return true;
    }
  }
  return false;
}

export function hasActivePaperTable(markdown: string): boolean {
  return hasActiveToken(markdown, PAPER_TABLE_TOKEN);
}

export function hasActivePaperStructuredTable(markdown: string): boolean {
  return hasActiveToken(markdown, PAPER_STRUCTURED_TABLE_TOKEN);
}

export function stripPaperTableWrapperLines(markdown: string): string {
  const lines = markdown.match(/.*(?:\r\n|\n|$)/g)?.filter(Boolean) ?? [];
  const output: string[] = [];
  let fence: MarkdownFence | undefined;
  for (const line of lines) {
    const content = line.replace(/\r?\n$/, "");
    if (fence) {
      output.push(line);
      if (closesFence(content, fence)) fence = undefined;
      continue;
    }
    const nextFence = openingFence(content);
    if (nextFence) {
      fence = nextFence;
      output.push(line);
      continue;
    }
    const strippedContent = content.replace(PAPER_TABLE_TAG, "");
    if (strippedContent === content) {
      output.push(line);
    } else if (strippedContent.trim()) {
      output.push(`${strippedContent}${line.slice(content.length)}`);
    }
  }
  return output.join("");
}
