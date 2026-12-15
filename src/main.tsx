import React from "react";import {createRoot} from "react-dom/client";
import {ConvexProvider,ConvexReactClient} from "convex/react";
import * as Sentry from "@sentry/react";
import App from "./App";import "./style.css";
if(import.meta.env.VITE_SENTRY_DSN) Sentry.init({dsn:import.meta.env.VITE_SENTRY_DSN,tracesSampleRate:0.2});
const url=import.meta.env.VITE_CONVEX_URL;
const tree=url?<ConvexProvider client={new ConvexReactClient(url)}><App/></ConvexProvider>:<App/>;
createRoot(document.getElementById("root")!).render(<React.StrictMode>{tree}</React.StrictMode>);
