import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { setLanguage } from "@/i18n";
import App from "./App";
import "./index.css";

setLanguage("fa");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
