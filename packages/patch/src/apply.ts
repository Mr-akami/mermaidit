import type { JsonObject, Document } from "@seq/core";
import type { PatchOp, Patch, ApplyResult } from "./types.js";
import { getAtPath, setAtPath, deleteAtPath, deepClone } from "./path.js";

export function applyOp(data: JsonObject, op: PatchOp): JsonObject {
  switch (op.op) {
    case "add":
      return setAtPath(data, op.path, op.value);

    case "remove":
      return deleteAtPath(data, op.path);

    case "update": {
      const existing = getAtPath(data, op.path);
      if (existing === undefined) {
        throw new Error(`Path not found for update: ${op.path.join(".")}`);
      }
      return setAtPath(data, op.path, op.value);
    }

    case "move": {
      const value = getAtPath(data, op.from);
      if (value === undefined) {
        throw new Error(`Source path not found for move: ${op.from.join(".")}`);
      }
      const afterDelete = deleteAtPath(data, op.from);
      return setAtPath(afterDelete, op.path, value);
    }
  }
}

export function applyPatch(doc: Document, patch: Patch): ApplyResult {
  if (patch.baseVersion !== doc.version) {
    return {
      success: false,
      conflicts: [],
    };
  }

  let data = deepClone(doc.data);

  try {
    for (const op of patch.ops) {
      data = applyOp(data, op);
    }
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      conflicts: [],
    };
  }
}

export function applyOps(data: JsonObject, ops: PatchOp[]): JsonObject {
  let result = deepClone(data);
  for (const op of ops) {
    result = applyOp(result, op);
  }
  return result;
}
