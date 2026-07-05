import { useMemo, useRef, useState } from "react";
import "./App.css";
import { converters, getConverter, runConversion } from "./converters";
import type { Converter } from "./converters/types";

const categoryClass: Record<Converter["category"], string> = {
  data: "badge-data",
  format: "badge-format",
  igel: "badge-igel",
};

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [converterId, setConverterId] = useState(converters[0].id);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | undefined>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const converter = useMemo(
    () => getConverter(converterId) ?? converters[0],
    [converterId],
  );

  const handleConvert = () => {
    const result = runConversion(converter, input);
    setOutput(result.output);
    setError(result.error);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const text = await file.text();
    setInput(text);
    setOutput("");
    setError(undefined);
    event.target.value = "";
  };

  const handleSwap = () => {
    const reverse = converters.find((item) => {
      if (converter.id === "json-to-csv") return item.id === "csv-to-json";
      if (converter.id === "csv-to-json") return item.id === "json-to-csv";
      return false;
    });

    if (!reverse) {
      return;
    }

    setConverterId(reverse.id);
    setInput(output);
    setOutput("");
    setError(undefined);
  };

  const canSwap = converter.id === "json-to-csv" || converter.id === "csv-to-json";

  return (
    <div className="app">
      <header className="app-header">
        <h1>IGEL Conversion App</h1>
        <p>
          Convert scraped exports, configuration files, and reporting data between
          common formats. Pick a converter, paste or upload input, then download the
          result.
        </p>
      </header>

      <main className="panel">
        <section className="controls">
          <label htmlFor="converter">
            Converter
            <select
              id="converter"
              value={converterId}
              onChange={(event) => {
                setConverterId(event.target.value);
                setOutput("");
                setError(undefined);
              }}
            >
              {converters.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <div className="converter-meta">
            <span className={`badge ${categoryClass[converter.category]}`}>
              {converter.category}
            </span>
            <span>{converter.description}</span>
          </div>
        </section>

        <section className="workspace">
          <div className="editor-panel">
            <div className="editor-header">
              <h2>{converter.inputLabel}</h2>
              <div className="editor-actions">
                <button
                  type="button"
                  className="button-secondary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Upload file
                </button>
                <button
                  type="button"
                  className="button-secondary"
                  onClick={() => {
                    setInput("");
                    setOutput("");
                    setError(undefined);
                  }}
                  disabled={!input && !output}
                >
                  Clear
                </button>
              </div>
            </div>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={`Paste ${converter.inputLabel.toLowerCase()} here...`}
              spellCheck={false}
            />
            <input
              ref={fileInputRef}
              className="hidden-input"
              type="file"
              accept={converter.inputAccept}
              onChange={handleFileUpload}
            />
          </div>

          <div className="editor-panel">
            <div className="editor-header">
              <h2>{converter.outputLabel}</h2>
              <div className="editor-actions">
                <button
                  type="button"
                  className="button-secondary"
                  onClick={() => navigator.clipboard.writeText(output)}
                  disabled={!output}
                >
                  Copy
                </button>
                <button
                  type="button"
                  className="button-secondary"
                  onClick={() =>
                    downloadText(`converted.${converter.outputExtension}`, output)
                  }
                  disabled={!output}
                >
                  Download
                </button>
              </div>
            </div>
            <textarea
              value={output}
              readOnly
              placeholder="Converted output will appear here..."
              spellCheck={false}
            />
          </div>
        </section>

        {error ? <div className="error-banner">{error}</div> : null}

        <footer className="toolbar">
          <span>{input.length.toLocaleString()} characters in</span>
          <div className="toolbar-actions">
            {canSwap ? (
              <button type="button" className="button-secondary" onClick={handleSwap}>
                Swap direction
              </button>
            ) : null}
            <button
              type="button"
              className="button-primary"
              onClick={handleConvert}
              disabled={!input.trim()}
            >
              Convert
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}
