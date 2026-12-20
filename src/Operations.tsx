import { useEffect, useState } from "react";
import { operations } from "./portfolio";

type Operation = (typeof operations)[number];

function initialQuery() {
  const query = window.location.hash.split("?")[1] ?? window.location.search.slice(1);
  return new URLSearchParams(query).get("q") ?? "";
}

export function Operations() {
  const [query, setQuery] = useState(initialQuery);
  const [classification, setClassification] = useState("all");
  const [category, setCategory] = useState("all");
  const categories = operations.map((operation) => operation.category);
  const matches = operations.filter((operation) => {
    const searchable = [operation.name, operation.id, operation.role, operation.category, ...operation.assets].join(" ").toLowerCase();
    return searchable.includes(query.trim().toLowerCase()) &&
      (classification === "all" || operation.classification === classification) &&
      (category === "all" || operation.category === category);
  });

  useEffect(() => {
    function syncQuery() {
      setQuery(initialQuery());
      setClassification("all");
      setCategory("all");
    }
    window.addEventListener("hashchange", syncQuery);
    return () => window.removeEventListener("hashchange", syncQuery);
  }, []);

  return (
    <div className="operations-dossiers">
      <div className="operations-filters">
        <label className="operation-search">
          <span>Search records</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Project or technology" />
        </label>
        <label>
          <span>Classification</span>
          <select value={classification} onChange={(event) => setClassification(event.target.value)}>
            <option value="all">All records</option>
            <option value="Declassified">Public</option>
            <option value="Partial release">Partial release</option>
          </select>
        </label>
        <label>
          <span>Category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">All categories</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>
      <div className="database-label" role="status">{matches.length} RECORD(S) FOUND</div>
      <div className="record-table" aria-label="Operation records">
        <div className="operation-table-heading" aria-hidden="true">
          <span>ID</span><span>OPERATION</span><span>CLASSIFICATION</span><span />
        </div>
        {matches.map((operation) => (
          <button type="button" key={operation.id} className="operation-row"
            onClick={() => {
              const dossier = document.getElementById(operation.id);
              dossier?.focus({ preventScroll: true });
              dossier?.scrollIntoView({ block: "start" });
            }}>
            <span className="record-id">{operation.id}</span>
            <span className="record-name">{operation.name}<small>{operation.category}</small></span>
            <span className={operation.repository ? "classification-public" : "classification-partial"}>{operation.classification}</span>
            <span aria-hidden="true">›</span>
          </button>
        ))}
        {matches.length === 0 && <p className="empty-records">No records match the selected filters.</p>}
      </div>

      {matches.map((operation) => <OperationDossier key={operation.id} operation={operation} />)}
    </div>
  );
}

function OperationDossier({ operation }: { operation: Operation }) {
  const partial = operation.classification === "Partial release";

  return (
    <article className="operation-dossier" id={operation.id} tabIndex={-1}>
      <p className={partial ? "operation-classification classification-partial" : "operation-classification"}>
        {partial ? "PARTIALLY DECLASSIFIED" : operation.classification.toUpperCase()} // {operation.id}
      </p>
      <h2>{operation.name}</h2>
      <p className="operation-role">Assigned role: {operation.role}</p>
      <p>{operation.description}</p>

      <h3>Documented findings</h3>
      <ul className="operation-findings">
        {operation.contributions.map((finding) => <li key={finding}>{finding}</li>)}
      </ul>

      {partial && (
        <div className="operation-restricted">
          <h3>Restricted material</h3>
          <div className="operation-redactions" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <p>Additional documentation withheld from public release.</p>
        </div>
      )}
      <footer className="operation-assets">
        <span>Technical assets: {operation.assets.join(" / ")}</span>
        {operation.repository && (
          <a className="terminal-link" href={operation.repository} aria-label={operation.name + " on GitHub"}>[GitHub repository]</a>
        )}
      </footer>
    </article>
  );
}

