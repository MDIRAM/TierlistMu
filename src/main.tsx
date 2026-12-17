import { createRoot } from "react-dom/client";
import { App } from "./App";
import { loadLibrary } from "./storage/library";
import "./styles/editor.css";
const root = createRoot(document.getElementById("root")!);
const props = await loadLibrary();
root.render(<App {...props} />);
