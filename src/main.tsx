import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./assets/fonts/fonts.css";
import "./index.css";
import { watchForUpdates } from "./lib/appUpdate";

if (import.meta.env.PROD) watchForUpdates();

createRoot(document.getElementById("root")!).render(<App />);
