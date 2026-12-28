import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource-variable/instrument-sans/wght.css";
import "./style.css";

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
createRoot(document.getElementById("root")!).render(<StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>);
