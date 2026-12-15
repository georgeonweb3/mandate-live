import { jsx as _jsx } from "react/jsx-runtime";
import React from "react";
import { createRoot } from "react-dom/client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import * as Sentry from "@sentry/react";
import App from "./App";
import "./style.css";
if (import.meta.env.VITE_SENTRY_DSN)
    Sentry.init({ dsn: import.meta.env.VITE_SENTRY_DSN, tracesSampleRate: 0.2 });
const url = import.meta.env.VITE_CONVEX_URL;
const tree = url ? _jsx(ConvexProvider, { client: new ConvexReactClient(url), children: _jsx(App, {}) }) : _jsx(App, {});
createRoot(document.getElementById("root")).render(_jsx(React.StrictMode, { children: tree }));
