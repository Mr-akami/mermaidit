import type { Path, JsonValue } from "@seq/core";

export interface AddOp {
  op: "add";
  path: Path;
  value: JsonValue;
}

export interface RemoveOp {
  op: "remove";
  path: Path;
  oldValue?: JsonValue;
}

export interface UpdateOp {
  op: "update";
  path: Path;
  value: JsonValue;
  oldValue?: JsonValue;
}

export interface MoveOp {
  op: "move";
  from: Path;
  path: Path;
}

export type PatchOp = AddOp | RemoveOp | UpdateOp | MoveOp;

export interface Patch {
  baseVersion: number;
  ops: PatchOp[];
}

export interface ConflictInfo {
  op1: PatchOp;
  op2: PatchOp;
  type: "write-write" | "write-delete" | "delete-write" | "move-conflict";
  path: Path;
}

export interface ApplyResult {
  success: boolean;
  data?: Record<string, JsonValue>;
  conflicts?: ConflictInfo[];
}
