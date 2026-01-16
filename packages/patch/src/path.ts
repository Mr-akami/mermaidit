import type { Path, JsonValue, JsonObject, JsonArray } from "@seq/core";

export function getAtPath(obj: JsonValue, path: Path): JsonValue | undefined {
  let current: JsonValue = obj;
  for (const key of path) {
    if (current === null || typeof current !== "object") {
      return undefined;
    }
    if (Array.isArray(current)) {
      if (typeof key !== "number") return undefined;
      current = current[key];
    } else {
      if (typeof key !== "string") return undefined;
      current = (current as JsonObject)[key];
    }
    if (current === undefined) return undefined;
  }
  return current;
}

export function setAtPath(
  obj: JsonObject,
  path: Path,
  value: JsonValue
): JsonObject {
  if (path.length === 0) {
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      return value as JsonObject;
    }
    throw new Error("Cannot replace root with non-object");
  }

  const result = deepClone(obj);
  let current: JsonValue = result;

  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i];
    if (current === null || typeof current !== "object") {
      throw new Error(`Invalid path: ${path.slice(0, i + 1).join(".")}`);
    }
    if (Array.isArray(current)) {
      if (typeof key !== "number") throw new Error("Array index must be number");
      current = current[key];
    } else {
      if (typeof key !== "string") throw new Error("Object key must be string");
      current = (current as JsonObject)[key];
    }
  }

  const lastKey = path[path.length - 1];
  if (current === null || typeof current !== "object") {
    throw new Error(`Invalid path: ${path.join(".")}`);
  }

  if (Array.isArray(current)) {
    if (typeof lastKey !== "number") throw new Error("Array index must be number");
    current[lastKey] = value;
  } else {
    if (typeof lastKey !== "string") throw new Error("Object key must be string");
    (current as JsonObject)[lastKey] = value;
  }

  return result;
}

export function deleteAtPath(obj: JsonObject, path: Path): JsonObject {
  if (path.length === 0) {
    throw new Error("Cannot delete root");
  }

  const result = deepClone(obj);
  let current: JsonValue = result;

  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i];
    if (current === null || typeof current !== "object") {
      throw new Error(`Invalid path: ${path.slice(0, i + 1).join(".")}`);
    }
    if (Array.isArray(current)) {
      if (typeof key !== "number") throw new Error("Array index must be number");
      current = current[key];
    } else {
      if (typeof key !== "string") throw new Error("Object key must be string");
      current = (current as JsonObject)[key];
    }
  }

  const lastKey = path[path.length - 1];
  if (current === null || typeof current !== "object") {
    throw new Error(`Invalid path: ${path.join(".")}`);
  }

  if (Array.isArray(current)) {
    if (typeof lastKey !== "number") throw new Error("Array index must be number");
    current.splice(lastKey, 1);
  } else {
    if (typeof lastKey !== "string") throw new Error("Object key must be string");
    delete (current as JsonObject)[lastKey];
  }

  return result;
}

export function deepClone<T extends JsonValue>(value: T): T {
  if (value === null || typeof value !== "object") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(deepClone) as T;
  }
  const result: JsonObject = {};
  for (const key of Object.keys(value)) {
    result[key] = deepClone((value as JsonObject)[key]);
  }
  return result as T;
}

export function pathsEqual(a: Path, b: Path): boolean {
  if (a.length !== b.length) return false;
  return a.every((v, i) => v === b[i]);
}

export function isAncestorPath(ancestor: Path, descendant: Path): boolean {
  if (ancestor.length >= descendant.length) return false;
  return ancestor.every((v, i) => v === descendant[i]);
}

export function pathToString(path: Path): string {
  return path.map((p) => String(p)).join(".");
}
