import { describe, it, expect } from "vitest";
import {
  calculateRelation,
  buildGraph,
  toSemanticSteps,
  bfsShortestPath,
} from "../index.js";
import type { PersonGraphNode } from "../types.js";

function makePersons(): PersonGraphNode[] {
  // Family:
  //   Dada(1940) + Dadi(1945)
  //     ├─ Papa(1970) + Maa(1972)
  //     │   ├─ Self(1995, M)
  //     │   ├─ Bhai(1998, M)
  //     │   └─ Bahen(2000, F)
  //     ├─ Tau(1968, M) + Tai(1969, F)
  //     │   └─ CousinBhai(1996, M)
  //     └─ Chacha(1975, M) + Chachi(1977, F)
  //   Nana(1942) + Nani(1944)
  //     └─ Mama(1973, M) + Mami(1975, F)
  //   Patni(1997, F) + Sasur(1970, M) + Saas(1972, F)
  return [
    {
      _id: "dada",
      name: "Ram",
      gender: "M",
      dob: "1940-01-01",
      spouseIds: ["dadi"],
      isDeceased: true,
    },
    {
      _id: "dadi",
      name: "Sita",
      gender: "F",
      dob: "1945-01-01",
      spouseIds: ["dada"],
      isDeceased: false,
    },
    {
      _id: "papa",
      name: "Shyam",
      gender: "M",
      dob: "1970-01-01",
      fatherId: "dada",
      motherId: "dadi",
      spouseIds: ["maa"],
      isDeceased: false,
    },
    {
      _id: "maa",
      name: "Radha",
      gender: "F",
      dob: "1972-01-01",
      fatherId: "nana",
      motherId: "nani",
      spouseIds: ["papa"],
      isDeceased: false,
    },
    {
      _id: "self",
      name: "Arjun",
      gender: "M",
      dob: "1995-01-01",
      fatherId: "papa",
      motherId: "maa",
      spouseIds: ["patni"],
      isDeceased: false,
    },
    {
      _id: "bhai",
      name: "Vikram",
      gender: "M",
      dob: "1998-01-01",
      fatherId: "papa",
      motherId: "maa",
      spouseIds: [],
      isDeceased: false,
    },
    {
      _id: "bahen",
      name: "Priya",
      gender: "F",
      dob: "2000-01-01",
      fatherId: "papa",
      motherId: "maa",
      spouseIds: [],
      isDeceased: false,
    },
    {
      _id: "tau",
      name: "Mohan",
      gender: "M",
      dob: "1968-01-01",
      fatherId: "dada",
      motherId: "dadi",
      spouseIds: ["tai"],
      isDeceased: false,
    },
    {
      _id: "tai",
      name: "Kamla",
      gender: "F",
      dob: "1969-01-01",
      spouseIds: ["tau"],
      isDeceased: false,
    },
    {
      _id: "chacha",
      name: "Ravi",
      gender: "M",
      dob: "1975-01-01",
      fatherId: "dada",
      motherId: "dadi",
      spouseIds: ["chachi"],
      isDeceased: false,
    },
    {
      _id: "chachi",
      name: "Sunita",
      gender: "F",
      dob: "1977-01-01",
      spouseIds: ["chacha"],
      isDeceased: false,
    },
    {
      _id: "cousin",
      name: "Deepak",
      gender: "M",
      dob: "1996-01-01",
      fatherId: "tau",
      motherId: "tai",
      spouseIds: [],
      isDeceased: false,
    },
    {
      _id: "nana",
      name: "Gopal",
      gender: "M",
      dob: "1942-01-01",
      spouseIds: ["nani"],
      isDeceased: false,
    },
    {
      _id: "nani",
      name: "Parvati",
      gender: "F",
      dob: "1944-01-01",
      spouseIds: ["nana"],
      isDeceased: false,
    },
    {
      _id: "mama",
      name: "Kishore",
      gender: "M",
      dob: "1973-01-01",
      fatherId: "nana",
      motherId: "nani",
      spouseIds: ["mami"],
      isDeceased: false,
    },
    {
      _id: "mami",
      name: "Geeta",
      gender: "F",
      dob: "1975-01-01",
      spouseIds: ["mama"],
      isDeceased: false,
    },
    {
      _id: "patni",
      name: "Anjali",
      gender: "F",
      dob: "1997-01-01",
      fatherId: "sasur",
      motherId: "saas",
      spouseIds: ["self"],
      isDeceased: false,
    },
    {
      _id: "sasur",
      name: "Vijay",
      gender: "M",
      dob: "1970-01-01",
      spouseIds: ["saas"],
      isDeceased: false,
    },
    {
      _id: "saas",
      name: "Meera",
      gender: "F",
      dob: "1972-01-01",
      spouseIds: ["sasur"],
      isDeceased: false,
    },
  ];
}

describe("Relation Engine", () => {
  const persons = makePersons();

  it("direct: father → Papa", () => {
    const r = calculateRelation({ selfId: "self", targetId: "papa", persons })!;
    expect(r.primaryLabel).toBe("Papa");
    expect(r.primaryPath).toBe("F");
    expect(r.hasDirectTerm).toBe(true);
  });

  it("grandfather: F>F → Dada", () => {
    const r = calculateRelation({ selfId: "self", targetId: "dada", persons })!;
    expect(r.primaryLabel).toBe("Late Dada"); // deceased + direct term
    expect(r.primaryPath).toBe("F>F");
  });

  it("father's older brother: F>B → Tau", () => {
    const r = calculateRelation({ selfId: "self", targetId: "tau", persons })!;
    expect(r.primaryLabel).toBe("Tau");
    expect(r.primaryPath).toBe("F>B");
    expect(r.confidence).toBe("high");
  });

  it("father's younger brother: F>B → Chacha", () => {
    const r = calculateRelation({
      selfId: "self",
      targetId: "chacha",
      persons,
    })!;
    expect(r.primaryLabel).toBe("Chacha");
  });

  it("father's older brother's wife: F>B>W → Tai", () => {
    const r = calculateRelation({ selfId: "self", targetId: "tai", persons })!;
    expect(r.primaryLabel).toBe("Tai");
  });

  it("father's younger brother's wife: F>B>W → Chachi", () => {
    const r = calculateRelation({
      selfId: "self",
      targetId: "chachi",
      persons,
    })!;
    expect(r.primaryLabel).toBe("Chachi");
  });

  it("maternal uncle: M>B → Mama", () => {
    const r = calculateRelation({ selfId: "self", targetId: "mama", persons })!;
    expect(r.primaryLabel).toBe("Mama");
    expect(r.primaryPath).toBe("M>B");
  });

  it("maternal uncle's wife: M>B>W → Mami", () => {
    const r = calculateRelation({ selfId: "self", targetId: "mami", persons })!;
    expect(r.primaryLabel).toBe("Mami");
  });

  it("wife: W → Patni", () => {
    const r = calculateRelation({
      selfId: "self",
      targetId: "patni",
      persons,
    })!;
    expect(r.primaryLabel).toBe("Patni");
  });

  it("father-in-law: W>F → Sasur", () => {
    const r = calculateRelation({
      selfId: "self",
      targetId: "sasur",
      persons,
    })!;
    expect(r.primaryLabel).toBe("Sasur");
  });

  it("brother: B → Bhai", () => {
    const r = calculateRelation({ selfId: "self", targetId: "bhai", persons })!;
    expect(r.primaryLabel).toBe("Bhai");
  });

  it("sister: Z → Bahen", () => {
    const r = calculateRelation({
      selfId: "self",
      targetId: "bahen",
      persons,
    })!;
    expect(r.primaryLabel).toBe("Bahen");
  });

  it("cousin (father's brother's son): F>B>S", () => {
    const r = calculateRelation({
      selfId: "self",
      targetId: "cousin",
      persons,
    })!;
    expect(r.primaryLabel).toBe("Cousin bhai");
    expect(r.primaryPath).toBe("F>B>S");
  });

  it("nana: M>F → Nana", () => {
    const r = calculateRelation({ selfId: "self", targetId: "nana", persons })!;
    expect(r.primaryLabel).toBe("Nana");
  });

  it("reverse: husband's wife (self→patni) = Patni", () => {
    const r = calculateRelation({
      selfId: "patni",
      targetId: "self",
      persons,
    })!;
    expect(r.primaryLabel).toBe("Pati");
  });

  it("missing DOB for elder/younger → confidence low", () => {
    const p: PersonGraphNode[] = [
      {
        _id: "a",
        name: "A",
        gender: "M",
        dob: "1980-01-01",
        fatherId: "f",
        spouseIds: [],
        isDeceased: false,
      },
      {
        _id: "f",
        name: "F",
        gender: "M",
        fatherId: "g",
        spouseIds: [],
        isDeceased: false,
      },
      { _id: "g", name: "G", gender: "M", spouseIds: [], isDeceased: false },
      {
        _id: "u",
        name: "U",
        gender: "M",
        fatherId: "g",
        spouseIds: [],
        isDeceased: false,
      }, // no DOB
    ];
    const r = calculateRelation({ selfId: "a", targetId: "u", persons: p })!;
    expect(r.primaryLabel).toBe("Papa ke bhai");
    expect(r.confidence).toBe("low");
  });

  it("self === target → null", () => {
    const r = calculateRelation({ selfId: "self", targetId: "self", persons });
    expect(r).toBeNull();
  });

  it("unreachable target → null", () => {
    const p: PersonGraphNode[] = [
      { _id: "a", name: "A", gender: "M", spouseIds: [], isDeceased: false },
      { _id: "b", name: "B", gender: "F", spouseIds: [], isDeceased: false },
    ];
    const r = calculateRelation({ selfId: "a", targetId: "b", persons: p });
    expect(r).toBeNull();
  });

  it("semantic conversion: [F, F, S] → [F, B]", () => {
    const g = buildGraph(makePersons());
    const raw = bfsShortestPath(g, "self", "chacha")!;
    const sem = toSemanticSteps(g, raw);
    expect(sem.map((s) => s.edge).join(">")).toBe("F>B");
  });

  it("deceased with fallback → no 'Late' prefix", () => {
    const p: PersonGraphNode[] = [
      {
        _id: "a",
        name: "A",
        gender: "M",
        fatherId: "f",
        spouseIds: [],
        isDeceased: false,
      },
      {
        _id: "f",
        name: "F",
        gender: "M",
        fatherId: "g",
        spouseIds: [],
        isDeceased: false,
      },
      { _id: "g", name: "G", gender: "M", spouseIds: [], isDeceased: false },
      {
        _id: "u",
        name: "U",
        gender: "M",
        fatherId: "g",
        spouseIds: [],
        isDeceased: true,
      },
      {
        _id: "us",
        name: "US",
        gender: "M",
        fatherId: "u",
        spouseIds: [],
        isDeceased: false,
      },
      {
        _id: "uss",
        name: "USS",
        gender: "M",
        fatherId: "us",
        spouseIds: [],
        isDeceased: true,
      },
    ];
    // Self's father's brother's son's son — no direct term, fallback
    const r = calculateRelation({ selfId: "a", targetId: "uss", persons: p })!;
    expect(r.hasDirectTerm).toBe(false);
    expect(r.primaryLabel).not.toMatch(/^Late /);
  });
});
