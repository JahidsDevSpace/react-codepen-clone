import { useEffect, useState, useRef } from "react";
import Editor from "./components/Editor";
import useLocalStorage from "./hooks/useLocalStorage";

const bridge = `<script>
    parent.postMessage({ type: "clear" }, "*");
    const format = (v) => {
      if (typeof v === "string") return v;
      if (v instanceof Error) return v.message;
      try { return JSON.stringify(v) ?? String(v); } catch { return String(v); }
    };
    const send = (type, args) =>
      parent.postMessage({ type, text: args.map(format).join(" ") }, "*");
    ["log", "warn", "error"].forEach((type) => {
      console[type] = (...args) => send(type, args);
    });
    window.onerror = (message) => send("error", [message]);
  <\/script>`;

function App() {
  const [html, setHtml] = useLocalStorage('html',"");
  const [css, setCss] = useLocalStorage('css',"");
  const [js, setJs] = useLocalStorage('js',"");
  const [srcDoc, setSrcDoc] = useState('');
  const [logs, setLogs] = useState([]);
  const iframeRef = useRef(null);

  useEffect(() => {
    const onMessage = (e) => {
      if (e.source !== iframeRef.current?.contentWindow) return;
      const { type, text } = e.data ?? {};
      if (type === "clear") setLogs([]);
      else if (
        ["log", "warn", "error"].includes(type) &&
        typeof text === "string"
      ) {
        setLogs((prev) => [...prev, { type, text }]);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const safeJs = js.replace(/<\/script/gi, "<\\/script");
      setSrcDoc(`
        <html>
          <head>${bridge}<style>body { color: white }</style><style>${css}</style></head>
          <body>${html}<script>${safeJs}</script></body>
        </html>
      `);
    }, 250);

    return () => clearTimeout(timeout);
  }, [html, css, js]);

  return (
    <>
      <div className="flex flex-col md:flex-row md:h-[50vh] bg-[hsl(225,6%,25%)]">
        <Editor
          language="xml"
          displayName="HTML"
          value={html}
          onChange={setHtml}
        />
        <Editor
          language="css"
          displayName="CSS"
          value={css}
          onChange={setCss}
        />
        <Editor
          language="javascript"
          displayName="JS"
          value={js}
          onChange={setJs}
        />
      </div>

      <div className="flex flex-col md:flex-row md:h-[50vh] gap-4 px-2 pb-2 bg-[hsl(225,6%,25%)]">
        <iframe
          ref={iframeRef}
          srcDoc={srcDoc}
          title="output"
          sandbox="allow-scripts"
          className="h-80 md:h-full md:flex-1 min-w-0 rounded-lg bg-[#202525]"
        />
        <div className="h-48 md:h-auto w-full md:w-1/3 shrink-0 overflow-auto bg-[hsl(225,6%,13%)] p-2 font-mono text-sm text-white rounded-lg">
          <div className="flex items-center justify-between mb-2 text-slate-400">
            <span>Console</span>
            <button
              type="button"
              onClick={() => setLogs([])}
              className="cursor-pointer rounded border px-2 text-xs hover:text-white"
            >
              Clear
            </button>
          </div>
          {logs.map((log, i) => (
            <p
              key={i}
              className={
                log.type === "error"
                  ? "text-red-400"
                  : log.type === "warn"
                    ? "text-yellow-300"
                    : "text-white"
              }
            >
              {log.text}
            </p>
          ))}
        </div>
      </div>
    </>
  );
}

export default App;
