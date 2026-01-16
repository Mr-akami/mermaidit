export type {
  PatchOp,
  AddOp,
  RemoveOp,
  UpdateOp,
  MoveOp,
  Patch,
  ConflictInfo,
  ApplyResult,
} from "./types.js";

export { applyPatch, applyOp, applyOps } from "./apply.js";

export {
  detectConflict,
  detectConflicts,
  hasConflicts,
} from "./conflict.js";

export {
  getAtPath,
  setAtPath,
  deleteAtPath,
  deepClone,
  pathsEqual,
  isAncestorPath,
  pathToString,
} from "./path.js";
