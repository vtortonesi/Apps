export type ConverterCategory = "data" | "format" | "igel";

export interface Converter {
  id: string;
  name: string;
  description: string;
  category: ConverterCategory;
  inputLabel: string;
  outputLabel: string;
  inputAccept?: string;
  outputExtension: string;
  convert: (input: string) => string;
}

export interface ConversionResult {
  output: string;
  error?: string;
}
