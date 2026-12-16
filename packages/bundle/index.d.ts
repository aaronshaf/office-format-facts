export interface Provenance {
  spec: string;
  edition?: string;
  ref: string;
  method?: string;
}

export interface Fact {
  id: string;
  kind: string;
  subject: string | string[];
  value: unknown;
  note?: string;
  viewer_relevance?: string;
  confidence: "spec-stated" | "observed-in-LibreOffice" | "observed-in-Word" | "inferred";
  needs?: string;
  provenance: Provenance[];
}

export interface FactSet {
  $schema?: string;
  fact_set: string;
  facts: Fact[];
}

export interface MappingDoc {
  [key: string]: unknown;
}

export interface ConformanceCase {
  id: string;
  input: unknown;
  expected: unknown;
  [key: string]: unknown;
}

export interface ConformanceSuite {
  suite: string;
  cases: ConformanceCase[];
  [key: string]: unknown;
}

export interface BundleCounts {
  fact_sets: number;
  facts: number;
  mappings: number;
  conformance_suites: number;
  conformance_cases: number;
}

export interface OfficeFormatFactsBundle {
  bundle_version: number;
  sources_sha256: string;
  counts: BundleCounts;
  facts: Record<string, FactSet>;
  mappings: Record<string, MappingDoc>;
  conformance: Record<string, ConformanceSuite>;
}

export interface FactHit extends Fact {
  fact_set: string;
}

export function loadBundle(bundlePath?: string): OfficeFormatFactsBundle;
export function verifyBundleSha256(bundle: OfficeFormatFactsBundle, repoRoot?: string): boolean;
export function findFactById(bundle: OfficeFormatFactsBundle, id: string): FactHit | undefined;
export function searchFacts(bundle: OfficeFormatFactsBundle, query: string): FactHit[];
export function listConformanceSuites(bundle: OfficeFormatFactsBundle): string[];
