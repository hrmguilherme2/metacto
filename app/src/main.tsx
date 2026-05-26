import { OsdkProvider2 } from "@gsoftware/react/experimental";
import ReactDOM from "react-dom/client";

import App from "./App.js";
import { $ } from "./foundryClient.js";
import "./index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

ReactDOM.createRoot(rootElement).render(
  <OsdkProvider2 client={$}>
    <App />
  </OsdkProvider2>,
);
