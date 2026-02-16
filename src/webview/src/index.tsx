import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
// import AgGridPage from "./table";
import AgGridAssertionsPage from "./Ag-grid-table/AgGridAssertionsPage";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div className="page">
      <div className="page-content">
        <AgGridAssertionsPage />
      </div>
    </div>
  </StrictMode>,
);
