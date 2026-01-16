import { describe, it, expect } from "vitest";
import type { Document } from "@seq/core";
import type { PatchOp, Patch } from "./types.js";
import { applyPatch, applyOp, applyOps } from "./apply.js";
import { detectConflict, detectConflicts, hasConflicts } from "./conflict.js";
import {
  getAtPath,
  setAtPath,
  deleteAtPath,
  deepClone,
  pathsEqual,
  isAncestorPath,
} from "./path.js";

describe("path utilities", () => {
  describe("getAtPath", () => {
    it("gets nested value", () => {
      const obj = { a: { b: { c: 42 } } };
      expect(getAtPath(obj, ["a", "b", "c"])).toBe(42);
    });

    it("gets array element", () => {
      const obj = { items: [1, 2, 3] };
      expect(getAtPath(obj, ["items", 1])).toBe(2);
    });

    it("returns undefined for missing path", () => {
      const obj = { a: 1 };
      expect(getAtPath(obj, ["b"])).toBeUndefined();
    });

    it("returns root for empty path", () => {
      const obj = { a: 1 };
      expect(getAtPath(obj, [])).toEqual({ a: 1 });
    });
  });

  describe("setAtPath", () => {
    it("sets nested value", () => {
      const obj = { a: { b: 1 } };
      const result = setAtPath(obj, ["a", "b"], 42);
      expect(result.a.b).toBe(42);
      expect(obj.a.b).toBe(1); // original unchanged
    });

    it("sets array element", () => {
      const obj = { items: [1, 2, 3] };
      const result = setAtPath(obj, ["items", 1], 99);
      expect(result.items[1]).toBe(99);
    });

    it("creates nested structure", () => {
      const obj = { a: { b: {} } };
      const result = setAtPath(obj, ["a", "b", "c"], "new");
      expect((result.a.b as Record<string, unknown>).c).toBe("new");
    });
  });

  describe("deleteAtPath", () => {
    it("deletes nested key", () => {
      const obj = { a: { b: 1, c: 2 } };
      const result = deleteAtPath(obj, ["a", "b"]);
      expect(result.a).toEqual({ c: 2 });
    });

    it("deletes array element", () => {
      const obj = { items: [1, 2, 3] };
      const result = deleteAtPath(obj, ["items", 1]);
      expect(result.items).toEqual([1, 3]);
    });

    it("throws on empty path", () => {
      expect(() => deleteAtPath({}, [])).toThrow();
    });
  });

  describe("pathsEqual", () => {
    it("returns true for equal paths", () => {
      expect(pathsEqual(["a", "b"], ["a", "b"])).toBe(true);
    });

    it("returns false for different paths", () => {
      expect(pathsEqual(["a", "b"], ["a", "c"])).toBe(false);
    });

    it("returns false for different lengths", () => {
      expect(pathsEqual(["a"], ["a", "b"])).toBe(false);
    });
  });

  describe("isAncestorPath", () => {
    it("returns true for ancestor", () => {
      expect(isAncestorPath(["a"], ["a", "b", "c"])).toBe(true);
    });

    it("returns false for equal paths", () => {
      expect(isAncestorPath(["a", "b"], ["a", "b"])).toBe(false);
    });

    it("returns false for non-ancestor", () => {
      expect(isAncestorPath(["a", "b"], ["a", "c"])).toBe(false);
    });
  });

  describe("deepClone", () => {
    it("clones nested objects", () => {
      const obj = { a: { b: [1, 2, { c: 3 }] } };
      const clone = deepClone(obj);
      expect(clone).toEqual(obj);
      expect(clone).not.toBe(obj);
      expect(clone.a).not.toBe(obj.a);
    });
  });
});

describe("applyOp", () => {
  it("applies add op", () => {
    const data = { a: 1 };
    const result = applyOp(data, { op: "add", path: ["b"], value: 2 });
    expect(result).toEqual({ a: 1, b: 2 });
  });

  it("applies remove op", () => {
    const data = { a: 1, b: 2 };
    const result = applyOp(data, { op: "remove", path: ["b"] });
    expect(result).toEqual({ a: 1 });
  });

  it("applies update op", () => {
    const data = { a: 1 };
    const result = applyOp(data, { op: "update", path: ["a"], value: 99 });
    expect(result).toEqual({ a: 99 });
  });

  it("applies move op", () => {
    const data = { a: 1, b: 2 };
    const result = applyOp(data, { op: "move", from: ["a"], path: ["c"] });
    expect(result).toEqual({ b: 2, c: 1 });
  });

  it("throws on update missing path", () => {
    const data = { a: 1 };
    expect(() =>
      applyOp(data, { op: "update", path: ["missing"], value: 99 })
    ).toThrow();
  });

  it("throws on move missing source", () => {
    const data = { a: 1 };
    expect(() =>
      applyOp(data, { op: "move", from: ["missing"], path: ["b"] })
    ).toThrow();
  });
});

describe("applyOps", () => {
  it("applies multiple ops in sequence", () => {
    const data = { count: 0 };
    const ops: PatchOp[] = [
      { op: "update", path: ["count"], value: 1 },
      { op: "add", path: ["name"], value: "test" },
      { op: "add", path: ["items"], value: [] },
    ];
    const result = applyOps(data, ops);
    expect(result).toEqual({ count: 1, name: "test", items: [] });
  });
});

describe("applyPatch", () => {
  it("applies patch to document", () => {
    const doc: Document = { id: "doc1", version: 1, data: { x: 10 } };
    const patch: Patch = {
      baseVersion: 1,
      ops: [{ op: "update", path: ["x"], value: 20 }],
    };
    const result = applyPatch(doc, patch);
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ x: 20 });
  });

  it("fails on version mismatch", () => {
    const doc: Document = { id: "doc1", version: 2, data: { x: 10 } };
    const patch: Patch = {
      baseVersion: 1,
      ops: [{ op: "update", path: ["x"], value: 20 }],
    };
    const result = applyPatch(doc, patch);
    expect(result.success).toBe(false);
  });

  it("fails on invalid op", () => {
    const doc: Document = { id: "doc1", version: 1, data: { x: 10 } };
    const patch: Patch = {
      baseVersion: 1,
      ops: [{ op: "update", path: ["missing"], value: 20 }],
    };
    const result = applyPatch(doc, patch);
    expect(result.success).toBe(false);
  });
});

describe("conflict detection", () => {
  describe("detectConflict", () => {
    it("detects write-write conflict on same path", () => {
      const op1: PatchOp = { op: "update", path: ["a"], value: 1 };
      const op2: PatchOp = { op: "update", path: ["a"], value: 2 };
      const conflict = detectConflict(op1, op2);
      expect(conflict).not.toBeNull();
      expect(conflict?.type).toBe("write-write");
    });

    it("detects write-write on ancestor path", () => {
      const op1: PatchOp = { op: "update", path: ["a"], value: { b: 1 } };
      const op2: PatchOp = { op: "update", path: ["a", "b"], value: 2 };
      const conflict = detectConflict(op1, op2);
      expect(conflict?.type).toBe("write-write");
    });

    it("detects write-delete conflict", () => {
      const op1: PatchOp = { op: "update", path: ["a"], value: 1 };
      const op2: PatchOp = { op: "remove", path: ["a"] };
      const conflict = detectConflict(op1, op2);
      expect(conflict?.type).toBe("write-delete");
    });

    it("detects delete-write conflict", () => {
      const op1: PatchOp = { op: "remove", path: ["a"] };
      const op2: PatchOp = { op: "add", path: ["a"], value: 1 };
      const conflict = detectConflict(op1, op2);
      expect(conflict?.type).toBe("delete-write");
    });

    it("detects move source conflict", () => {
      const op1: PatchOp = { op: "move", from: ["a"], path: ["b"] };
      const op2: PatchOp = { op: "update", path: ["a"], value: 1 };
      const conflict = detectConflict(op1, op2);
      expect(conflict?.type).toBe("move-conflict");
    });

    it("no conflict on different paths", () => {
      const op1: PatchOp = { op: "update", path: ["a"], value: 1 };
      const op2: PatchOp = { op: "update", path: ["b"], value: 2 };
      const conflict = detectConflict(op1, op2);
      expect(conflict).toBeNull();
    });

    it("no conflict on double delete (idempotent)", () => {
      const op1: PatchOp = { op: "remove", path: ["a"] };
      const op2: PatchOp = { op: "remove", path: ["a"] };
      const conflict = detectConflict(op1, op2);
      expect(conflict).toBeNull();
    });
  });

  describe("detectConflicts", () => {
    it("finds all conflicts between op sets", () => {
      const ops1: PatchOp[] = [
        { op: "update", path: ["a"], value: 1 },
        { op: "add", path: ["b"], value: 2 },
      ];
      const ops2: PatchOp[] = [
        { op: "update", path: ["a"], value: 99 },
        { op: "remove", path: ["c"] },
      ];
      const conflicts = detectConflicts(ops1, ops2);
      expect(conflicts).toHaveLength(1);
      expect(conflicts[0].type).toBe("write-write");
    });
  });

  describe("hasConflicts", () => {
    it("returns true when conflicts exist", () => {
      const ops1: PatchOp[] = [{ op: "update", path: ["x"], value: 1 }];
      const ops2: PatchOp[] = [{ op: "remove", path: ["x"] }];
      expect(hasConflicts(ops1, ops2)).toBe(true);
    });

    it("returns false when no conflicts", () => {
      const ops1: PatchOp[] = [{ op: "update", path: ["x"], value: 1 }];
      const ops2: PatchOp[] = [{ op: "update", path: ["y"], value: 2 }];
      expect(hasConflicts(ops1, ops2)).toBe(false);
    });
  });
});
