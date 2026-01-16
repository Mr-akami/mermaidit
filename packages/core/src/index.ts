export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonArray;
export type JsonObject = { [key: string]: JsonValue };
export type JsonArray = JsonValue[];

export type Path = (string | number)[];

export interface Document {
  id: string;
  version: number;
  data: JsonObject;
}
