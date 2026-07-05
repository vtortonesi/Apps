function escapeCsvValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }

  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

function flattenObject(
  obj: Record<string, unknown>,
  prefix = "",
): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;

    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value as Record<string, unknown>, path));
    } else {
      result[path] = value;
    }
  }

  return result;
}

function recordsFromJson(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) {
    return data.map((item) =>
      item !== null && typeof item === "object" && !Array.isArray(item)
        ? flattenObject(item as Record<string, unknown>)
        : { value: item },
    );
  }

  if (data !== null && typeof data === "object") {
    return [flattenObject(data as Record<string, unknown>)];
  }

  return [{ value: data }];
}

function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      i += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      values.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  values.push(current);
  return values;
}

function setNestedValue(
  target: Record<string, unknown>,
  path: string,
  value: unknown,
): void {
  const parts = path.split(".");
  let current: Record<string, unknown> = target;

  for (let i = 0; i < parts.length - 1; i += 1) {
    const part = parts[i];
    const existing = current[part];
    if (existing === undefined || typeof existing !== "object" || Array.isArray(existing)) {
      current[part] = {};
    }
    current = current[part] as Record<string, unknown>;
  }

  const last = parts[parts.length - 1];
  const existing = current[last];
  if (typeof value === "string" && value.startsWith("{") && value.endsWith("}")) {
    try {
      current[last] = JSON.parse(value);
      return;
    } catch {
      // fall through
    }
  }

  if (typeof value === "string" && value.startsWith("[") && value.endsWith("]")) {
    try {
      current[last] = JSON.parse(value);
      return;
    } catch {
      // fall through
    }
  }

  if (existing !== undefined && typeof existing === "object" && !Array.isArray(existing)) {
    current[last] = value;
    return;
  }

  current[last] = value;
}

export function jsonToCsv(input: string): string {
  const data = JSON.parse(input) as unknown;
  const records = recordsFromJson(data);

  if (records.length === 0) {
    return "";
  }

  const headers = [...new Set(records.flatMap((record) => Object.keys(record)))];
  const lines = [
    headers.map(escapeCsvValue).join(","),
    ...records.map((record) =>
      headers.map((header) => escapeCsvValue(record[header])).join(","),
    ),
  ];

  return lines.join("\n");
}

export function csvToJson(input: string): string {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) {
    return "[]";
  }

  const headers = parseCsvLine(lines[0]);
  const records = lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const record: Record<string, unknown> = {};

    headers.forEach((header, index) => {
      setNestedValue(record, header, values[index] ?? "");
    });

    return record;
  });

  return JSON.stringify(records.length === 1 ? records[0] : records, null, 2);
}

export function formatJson(input: string): string {
  return JSON.stringify(JSON.parse(input), null, 2);
}

export function minifyJson(input: string): string {
  return JSON.stringify(JSON.parse(input));
}

export function xmlToJson(input: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(input, "application/xml");
  const parseError = doc.querySelector("parsererror");

  if (parseError) {
    throw new Error(parseError.textContent ?? "Invalid XML");
  }

  const convertNode = (node: Node): unknown => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim() ?? "";
      return text.length > 0 ? text : undefined;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      return undefined;
    }

    const element = node as Element;
    const children = Array.from(element.childNodes)
      .map(convertNode)
      .filter((value) => value !== undefined);

    const attributes = Object.fromEntries(
      Array.from(element.attributes).map((attr) => [attr.name, attr.value]),
    );

    if (children.length === 0) {
      return Object.keys(attributes).length > 0 ? { ...attributes } : "";
    }

    if (
      children.length === 1 &&
      typeof children[0] === "string" &&
      Object.keys(attributes).length === 0
    ) {
      return children[0];
    }

    const content: Record<string, unknown> = { ...attributes };

    for (const child of Array.from(element.children)) {
      const childValue = convertNode(child);
      const name = child.nodeName;

      if (content[name] === undefined) {
        content[name] = childValue;
      } else if (Array.isArray(content[name])) {
        (content[name] as unknown[]).push(childValue);
      } else {
        content[name] = [content[name], childValue];
      }
    }

    const textOnly = children.filter((child) => typeof child === "string");
    if (textOnly.length > 0 && Array.from(element.children).length === 0) {
      content["#text"] = textOnly.join("");
    }

    return content;
  };

  const rootName = doc.documentElement.nodeName;
  const rootValue = convertNode(doc.documentElement);

  return JSON.stringify({ [rootName]: rootValue }, null, 2);
}

export function igelKeyValueToJson(input: string): string {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));

  const result: Record<string, string> = {};

  for (const line of lines) {
    const separatorIndex = line.indexOf("=");
    if (separatorIndex === -1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim();
    result[key] = value;
  }

  return JSON.stringify(result, null, 2);
}
