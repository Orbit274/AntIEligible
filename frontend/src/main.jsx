import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { deleteExpiredItems } from "./storage/expiringItems.js";

// Before the first render, so the app only ever restores data that is current
deleteExpiredItems();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
