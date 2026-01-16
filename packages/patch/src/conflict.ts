import type { Path } from "@seq/core";
import type { PatchOp, ConflictInfo } from "./types.js";
import { pathsEqual, isAncestorPath } from "./path.js";

function pathsConflict(a: Path, b: Path): boolean {
  return pathsEqual(a, b) || isAncestorPath(a, b) || isAncestorPath(b, a);
}

function getTargetPath(op: PatchOp): Path {
  return op.path;
}

function getSourcePath(op: PatchOp): Path | undefined {
  if (op.op === "move") return op.from;
  return undefined;
}

function isWriteOp(op: PatchOp): boolean {
  return op.op === "add" || op.op === "update" || op.op === "move";
}

function isDeleteOp(op: PatchOp): boolean {
  return op.op === "remove";
}

export function detectConflict(op1: PatchOp, op2: PatchOp): ConflictInfo | null {
  const path1 = getTargetPath(op1);
  const path2 = getTargetPath(op2);
  const source1 = getSourcePath(op1);
  const source2 = getSourcePath(op2);

  // Check move source conflicts
  if (source1 && pathsConflict(source1, path2)) {
    return {
      op1,
      op2,
      type: "move-conflict",
      path: source1,
    };
  }
  if (source2 && pathsConflict(source2, path1)) {
    return {
      op1,
      op2,
      type: "move-conflict",
      path: source2,
    };
  }

  // Check target path conflicts
  if (!pathsConflict(path1, path2)) {
    return null;
  }

  // Both write same path
  if (isWriteOp(op1) && isWriteOp(op2)) {
    return {
      op1,
      op2,
      type: "write-write",
      path: path1,
    };
  }

  // Write then delete
  if (isWriteOp(op1) && isDeleteOp(op2)) {
    return {
      op1,
      op2,
      type: "write-delete",
      path: path1,
    };
  }

  // Delete then write
  if (isDeleteOp(op1) && isWriteOp(op2)) {
    return {
      op1,
      op2,
      type: "delete-write",
      path: path1,
    };
  }

  // Both delete same path (not really a conflict, but report it)
  if (isDeleteOp(op1) && isDeleteOp(op2)) {
    return null; // Idempotent delete
  }

  return null;
}

export function detectConflicts(ops1: PatchOp[], ops2: PatchOp[]): ConflictInfo[] {
  const conflicts: ConflictInfo[] = [];

  for (const op1 of ops1) {
    for (const op2 of ops2) {
      const conflict = detectConflict(op1, op2);
      if (conflict) {
        conflicts.push(conflict);
      }
    }
  }

  return conflicts;
}

export function hasConflicts(ops1: PatchOp[], ops2: PatchOp[]): boolean {
  for (const op1 of ops1) {
    for (const op2 of ops2) {
      if (detectConflict(op1, op2)) {
        return true;
      }
    }
  }
  return false;
}
