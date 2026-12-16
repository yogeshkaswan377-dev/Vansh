import type {
  Gender,
  PersonGraphNode,
  RelationResult,
} from "@vansh/shared-types";
import type { Graph, SemanticStep } from "./types.js";

export interface ResolveContext {
  target: PersonGraphNode;
  start: PersonGraphNode;
  steps: SemanticStep[];
  graph: Graph;
}

export type ResolveOutput = Omit<RelationResult, "alternates">;

export interface NamingEntry {
  key: string; // e.g. "F>B"
  targetGender?: Gender; // undefined = any
  resolve: (ctx: ResolveContext) => ResolveOutput;
}

/* ---------- helpers ---------- */

function dobOf(node: PersonGraphNode | undefined): Date | null {
  if (!node?.dob) return null;
  const d = new Date(node.dob);
  return Number.isNaN(d.getTime()) ? null : d;
}

function addrOf(name: string, label: string): string {
  return `${label} ji`;
}

function staticEntry(
  key: string,
  targetGender: Gender | undefined,
  label: string,
  description: string,
  addressOverride?: string
): NamingEntry {
  return {
    key,
    targetGender,
    resolve: ({ target }) => ({
      primaryLabel: label,
      primaryPath: key,
      description,
      address: addressOverride ?? addrOf(target.name, label),
      hasDirectTerm: true,
      confidence: "high",
      warnings: [],
    }),
  };
}

interface OlderYoungerOpts {
  olderLabel: string;
  youngerLabel: string;
  olderDescription: string;
  youngerDescription: string;
  olderAddress?: string;
  youngerAddress?: string;
  /** Index into semantic steps (0-based). -1 = start person. */
  ageRefPosition: number;
  /** Index into semantic steps whose DOB is compared. Default: last step (target). */
  ageTargetPosition?: number;
  fallbackLabel: string;
  fallbackDescription: string;
}

function olderYoungerEntry(
  key: string,
  targetGender: Gender | undefined,
  opts: OlderYoungerOpts
): NamingEntry {
  return {
    key,
    targetGender,
    resolve: ({ target, start, steps, graph }) => {
      const targetPos = opts.ageTargetPosition ?? steps.length - 1;
      const targetNode =
        targetPos >= 0
          ? graph.byId.get(steps[targetPos]!.personId)
          : undefined;
      const refNode =
        opts.ageRefPosition === -1
          ? start
          : graph.byId.get(steps[opts.ageRefPosition]!.personId);

      const tDob = dobOf(targetNode);
      const rDob = dobOf(refNode);

      if (!tDob || !rDob) {
        return {
          primaryLabel: opts.fallbackLabel,
          primaryPath: key,
          description: opts.fallbackDescription,
          address: `${target.name} ji`,
          hasDirectTerm: true,
          confidence: "low",
          warnings: ["DOB missing for elder/younger resolution"],
        };
      }

      const isOlder = tDob.getTime() < rDob.getTime();
      return {
        primaryLabel: isOlder ? opts.olderLabel : opts.youngerLabel,
        primaryPath: key,
        description: isOlder
          ? opts.olderDescription
          : opts.youngerDescription,
        address: isOlder
          ? (opts.olderAddress ?? addrOf(target.name, opts.olderLabel))
          : (opts.youngerAddress ?? addrOf(target.name, opts.youngerLabel)),
        hasDirectTerm: true,
        confidence: "high",
        warnings: [],
      };
    },
  };
}

/* ---------- THE TABLE (80+ entries) ---------- */

export const NAMING_TABLE: NamingEntry[] = [
  // ── Direct ────────────────────────────────────────────────
  staticEntry("F", "M", "Papa", "Aapke pitaji"),
  staticEntry("M", "F", "Maa", "Aapki maa"),
  staticEntry("H", "M", "Pati", "Aapke pati"),
  staticEntry("W", "F", "Patni", "Aapki patni"),
  staticEntry("P", "O", "Partner", "Aapke partner"),
  staticEntry("S", "M", "Beta", "Aapke bete"),
  staticEntry("D", "F", "Beti", "Aapki beti"),
  staticEntry("B", "M", "Bhai", "Aapke bhai"),
  staticEntry("Z", "F", "Bahen", "Aapki bahen"),

  // ── Grandparents ──────────────────────────────────────────
  staticEntry("F>F", "M", "Dada", "Aapke Papa ke Papa"),
  staticEntry("F>M", "F", "Dadi", "Aapke Papa ki Maa"),
  staticEntry("M>F", "M", "Nana", "Aapki Maa ke Papa"),
  staticEntry("M>M", "F", "Nani", "Aapki Maa ki Maa"),

  // ── Great-grandparents ────────────────────────────────────
  staticEntry("F>F>F", "M", "Pardada", "Aapke Dada ke Papa"),
  staticEntry("F>F>M", "F", "Pardadi", "Aapke Dada ki Maa"),
  staticEntry("M>M>F", "M", "Paranana", "Aapki Nani ke Papa"),
  staticEntry("M>M>M", "F", "Paranani", "Aapki Nani ki Maa"),

  // ── Paternal uncle / aunt (age-based) ─────────────────────
  olderYoungerEntry("F>B", "M", {
    olderLabel: "Tau",
    youngerLabel: "Chacha",
    olderDescription: "Aapke Papa ke bade bhai",
    youngerDescription: "Aapke Papa ke chhote bhai",
    ageRefPosition: 0, // father
    ageTargetPosition: 1, // uncle
    fallbackLabel: "Papa ke bhai",
    fallbackDescription: "Aapke Papa ke bhai",
  }),
  staticEntry("F>Z", "F", "Bua", "Aapke Papa ki bahen"),

  // ── Maternal uncle / aunt ─────────────────────────────────
  olderYoungerEntry("M>B", "M", {
    olderLabel: "Mama",
    youngerLabel: "Mama",
    olderDescription: "Aapki Maa ke bade bhai",
    youngerDescription: "Aapki Maa ke chhote bhai",
    ageRefPosition: 0,
    ageTargetPosition: 1,
    fallbackLabel: "Mama",
    fallbackDescription: "Aapki Maa ke bhai",
  }),
  olderYoungerEntry("M>Z", "F", {
    olderLabel: "Mausi",
    youngerLabel: "Mausi",
    olderDescription: "Aapki Maa ki badi bahen",
    youngerDescription: "Aapki Maa ki chhoti bahen",
    ageRefPosition: 0,
    ageTargetPosition: 1,
    fallbackLabel: "Mausi",
    fallbackDescription: "Aapki Maa ki bahen",
  }),

  // ── Uncle/aunt's spouses ──────────────────────────────────
  olderYoungerEntry("F>B>W", "F", {
    olderLabel: "Tai",
    youngerLabel: "Chachi",
    olderDescription: "Aapke Tau ki patni",
    youngerDescription: "Aapke Chacha ki patni",
    ageRefPosition: 0,
    ageTargetPosition: 1, // compare husband's DOB with father
    fallbackLabel: "Papa ke bhai ki patni",
    fallbackDescription: "Aapke Papa ke bhai ki patni",
  }),
  staticEntry("F>Z>H", "M", "Fufa", "Aapki Bua ke pati"),
  staticEntry("M>B>W", "F", "Mami", "Aapke Mama ki patni"),
  staticEntry("M>Z>H", "M", "Mausa", "Aapki Mausi ke pati"),

  // ── Siblings' children ────────────────────────────────────
  staticEntry("B>S", "M", "Bhatija", "Aapke bhai ka beta"),
  staticEntry("B>D", "F", "Bhatiji", "Aapke bhai ki beti"),
  staticEntry("Z>S", "M", "Bhanja", "Aapki bahen ka beta"),
  staticEntry("Z>D", "F", "Bhanji", "Aapki bahen ki beti"),

  // ── Grandchildren ─────────────────────────────────────────
  staticEntry("S>S", "M", "Pota", "Aapke bete ka beta"),
  staticEntry("S>D", "F", "Poti", "Aapke bete ki beti"),
  staticEntry("D>S", "M", "Nati", "Aapki beti ka beta"),
  staticEntry("D>D", "F", "Natin", "Aapki beti ki beti"),

  // ── In-laws (from spouse side) ────────────────────────────
  staticEntry("W>F", "M", "Sasur", "Aapki patni ke Papa"),
  staticEntry("W>M", "F", "Saas", "Aapki patni ki Maa"),
  staticEntry("H>F", "M", "Sasur", "Aapke pati ke Papa"),
  staticEntry("H>M", "F", "Saas", "Aapke pati ki Maa"),
  staticEntry("W>B", "M", "Sala", "Aapki patni ka bhai"),
  staticEntry("W>Z", "F", "Sali", "Aapki patni ki bahen"),
  olderYoungerEntry("H>B", "M", {
    olderLabel: "Jeth",
    youngerLabel: "Devar",
    olderDescription: "Aapke pati ke bade bhai",
    youngerDescription: "Aapke pati ke chhote bhai",
    ageRefPosition: 0, // husband
    ageTargetPosition: 1, // brother-in-law
    fallbackLabel: "Pati ke bhai",
    fallbackDescription: "Aapke pati ke bhai",
  }),
  staticEntry("H>Z", "F", "Nanad", "Aapke pati ki bahen"),

  // ── Spouse's siblings' spouses ────────────────────────────
  staticEntry("W>B>W", "F", "Sarhaj", "Aapki patni ke bhai ki patni"),
  staticEntry("W>Z>H", "M", "Sadu", "Aapki patni ki bahen ke pati"),

  // ── Siblings' spouses ────────────────────────────────────
  staticEntry("B>W", "F", "Bhabhi", "Aapke bhai ki patni"),
  staticEntry("Z>H", "M", "Jija", "Aapki bahen ke pati"),

  // ── Children's spouses ───────────────────────────────────
  staticEntry("S>W", "F", "Bahu", "Aapke bete ki patni"),
  staticEntry("D>H", "M", "Damad", "Aapki beti ke pati"),

  // ── Cousins (father's siblings' children) ────────────────
  staticEntry("F>B>S", "M", "Cousin bhai", "Aapke Chacha/Tau ka beta"),
  staticEntry("F>B>D", "F", "Cousin bahen", "Aapke Chacha/Tau ki beti"),
  staticEntry("F>Z>S", "M", "Cousin bhai", "Aapki Bua ka beta"),
  staticEntry("F>Z>D", "F", "Cousin bahen", "Aapki Bua ki beti"),

  // ── Cousins (mother's siblings' children) ────────────────
  staticEntry("M>B>S", "M", "Cousin bhai", "Aapke Mama ka beta"),
  staticEntry("M>B>D", "F", "Cousin bahen", "Aapke Mama ki beti"),
  staticEntry("M>Z>S", "M", "Cousin bhai", "Aapki Mausi ka beta"),
  staticEntry("M>Z>D", "F", "Cousin bahen", "Aapki Mausi ki beti"),

  // ── Niece/nephew's children ──────────────────────────────
  staticEntry("B>S>S", "M", "Grand-nephew", "Aapke Bhatije ka beta"),
  staticEntry("B>S>D", "F", "Grand-niece", "Aapke Bhatije ki beti"),
  staticEntry("B>D>S", "M", "Grand-nephew", "Aapki Bhatiji ka beta"),
  staticEntry("B>D>D", "F", "Grand-niece", "Aapki Bhatiji ki beti"),
  staticEntry("Z>S>S", "M", "Grand-nephew", "Aapke Bhanje ka beta"),
  staticEntry("Z>S>D", "F", "Grand-niece", "Aapke Bhanje ki beti"),
  staticEntry("Z>D>S", "M", "Grand-nephew", "Aapki Bhanji ka beta"),
  staticEntry("Z>D>D", "F", "Grand-niece", "Aapki Bhanji ki beti"),

  // ── Great-grandchildren ──────────────────────────────────
  staticEntry("S>S>S", "M", "Parpota", "Aapke Pote ka beta"),
  staticEntry("S>S>D", "F", "Parpoti", "Aapke Pote ki beti"),
  staticEntry("D>D>D", "F", "Par-natin", "Aapki Natin ki beti"),

  // ── Grand-in-laws ────────────────────────────────────────
  staticEntry("S>W>F", "M", "Samdhi", "Aapke bete ke sasur"),
  staticEntry("S>W>M", "F", "Samdhan", "Aapke bete ki saas"),
  staticEntry("D>H>F", "M", "Samdhi", "Aapki beti ke sasur"),
  staticEntry("D>H>M", "F", "Samdhan", "Aapki beti ki saas"),

  // ── Spouse's grand-relations ─────────────────────────────
  staticEntry("W>B>W", "F", "Sarhaj", "Aapki patni ke bhai ki patni"),
  staticEntry("W>Z>H", "M", "Sadu", "Aapki patni ki bahen ke pati"),
  staticEntry("H>Z>H", "M", "Nandoi", "Aapke pati ki bahen ke pati"),
  staticEntry("H>B>W", "F", "Jethani/Devrani", "Aapke pati ke bhai ki patni"),

  // ── Step-relations ───────────────────────────────────────
  staticEntry("F>W", "F", "Sauteli Maa", "Aapke Papa ki doosri patni"),
  staticEntry("M>H", "M", "Sautel Papa", "Aapki Maa ke doosre pati"),
];

/* ---------- Neutral 'O' gender overrides ---------- */

export const NEUTRAL_OVERRIDES: Record<string, string> = {
  F: "Parent",
  M: "Parent",
  S: "Child",
  D: "Child",
  B: "Sibling",
  Z: "Sibling",
  H: "Spouse",
  W: "Spouse",
  P: "Partner",
  "F>B": "Parent's sibling",
  "F>Z": "Parent's sibling",
  "M>B": "Parent's sibling",
  "M>Z": "Parent's sibling",
};

export function findNamingEntry(
  key: string,
  targetGender: Gender
): NamingEntry | null {
  // First try exact gender match
  const exact = NAMING_TABLE.find(
    (e) => e.key === key && e.targetGender === targetGender
  );
  if (exact) return exact;

  // Next try gender-agnostic entry
  const agnostic = NAMING_TABLE.find(
    (e) => e.key === key && e.targetGender === undefined
  );
  return agnostic ?? null;
}