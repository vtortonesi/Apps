import type { Converter } from "./types";
import {
  csvToJson,
  formatJson,
  igelKeyValueToJson,
  jsonToCsv,
  minifyJson,
  xmlToJson,
} from "./engine";

export const converters: Converter[] = [
  {
    id: "json-to-csv",
    name: "JSON → CSV",
    description: "Flatten JSON objects or arrays into a CSV table.",
    category: "data",
    inputLabel: "JSON input",
    outputLabel: "CSV output",
    inputAccept: ".json,application/json",
    outputExtension: "csv",
    convert: jsonToCsv,
  },
  {
    id: "csv-to-json",
    name: "CSV → JSON",
    description: "Convert CSV rows into structured JSON objects.",
    category: "data",
    inputLabel: "CSV input",
    outputLabel: "JSON output",
    inputAccept: ".csv,text/csv",
    outputExtension: "json",
    convert: csvToJson,
  },
  {
    id: "json-pretty",
    name: "Pretty-print JSON",
    description: "Format JSON with indentation for easier reading.",
    category: "format",
    inputLabel: "JSON input",
    outputLabel: "Formatted JSON",
    inputAccept: ".json,application/json",
    outputExtension: "json",
    convert: formatJson,
  },
  {
    id: "json-minify",
    name: "Minify JSON",
    description: "Remove whitespace from JSON payloads.",
    category: "format",
    inputLabel: "JSON input",
    outputLabel: "Minified JSON",
    inputAccept: ".json,application/json",
    outputExtension: "json",
    convert: minifyJson,
  },
  {
    id: "xml-to-json",
    name: "XML → JSON",
    description: "Parse XML exports (including UMS-style configs) into JSON.",
    category: "igel",
    inputLabel: "XML input",
    outputLabel: "JSON output",
    inputAccept: ".xml,application/xml,text/xml",
    outputExtension: "json",
    convert: xmlToJson,
  },
  {
    id: "igel-kv-to-json",
    name: "IGEL key=value → JSON",
    description: "Convert IGEL-style key=value configuration lines into JSON.",
    category: "igel",
    inputLabel: "Key=value lines",
    outputLabel: "JSON output",
    inputAccept: ".txt,.cfg,.ini,text/plain",
    outputExtension: "json",
    convert: igelKeyValueToJson,
  },
];

export function getConverter(id: string): Converter | undefined {
  return converters.find((converter) => converter.id === id);
}

export function runConversion(converter: Converter, input: string) {
  try {
    const output = converter.convert(input);
    return { output };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Conversion failed";
    return { output: "", error: message };
  }
}
