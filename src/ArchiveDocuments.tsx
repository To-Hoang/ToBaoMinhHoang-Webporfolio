import { archiveHref, recoveryFiles, recoveryNote, type ArchivePath } from "./archive";
import { capabilityGroups, contactEmail, cvUrl, githubProfile, operations } from "./portfolio";
import { Operations } from "./Operations";

export function ArchiveDocuments({ screen }: { screen: ArchivePath }) {
  return (
    <>
      {screen === "" && <ArchiveIndex />}
      {screen === "PERSONNEL" && <Personnel />}
      {screen === "OPERATIONS" && <Operations />}
      {screen === "CAPABILITIES" && <Capabilities />}
      <Communications hidden={screen !== "COMMUNICATIONS"} />
      {screen === "EXPORT" && <DocumentExport />}
      {screen === "SYSTEM" && <SystemRecords />}
      {screen === "_RECOVERED" && <RecoveredArchive />}
    </>
  );
}

function ArchiveIndex() {
  return (
    <div className="index-document">
      <p className="document-lead">1 personnel record available in the local archive.</p>
      <section className="record-panel">
        <header className="panel-heading">PERSONNEL / SUBJECT_001.DAT <span>PUBLIC COPY</span></header>
        <div className="index-personnel">
            <p className="record-id">SUBJECT ID · TMH-001</p>
            <h2 className="subject-name">To Bao Minh Hoang</h2>
            <p>Software Developer</p>
            <p className="document-muted">Bachelor of Information Technology · RMIT University Vietnam</p>
            <a className="terminal-button" href={archiveHref("PERSONNEL")}>Open personnel dossier <span aria-hidden="true">›</span></a>
        </div>
      </section>

      <section className="index-access" aria-label="Archive records">
        <a href={archiveHref("OPERATIONS")}><strong>OPERATIONS</strong><span>4 operation records</span><span aria-hidden="true">›</span></a>
        <a href={archiveHref("CAPABILITIES")}><strong>CAPABILITIES</strong><span>Technical profile</span><span aria-hidden="true">›</span></a>
        <a href={archiveHref("COMMUNICATIONS")}><strong>COMMUNICATIONS</strong><span>Contact channels</span><span aria-hidden="true">›</span></a>
        <a href={archiveHref("EXPORT")}><strong>EXPORT</strong><span>Personnel CV · PDF</span><span aria-hidden="true">›</span></a>
      </section>
    </div>
  );
}

function Personnel() {
  return (
    <div className="personnel-document">
      <div className="document-stamp"><span>PERSONNEL RECORD</span><span>TMH-001 / PUBLIC RELEASE</span></div>
      <section className="record-panel personnel-identity">
        <div>
          <p className="record-id">SUBJECT_001.DAT</p>
          <h2 className="subject-name">To Bao Minh Hoang</h2>
          <p>Software Developer</p>
          <div className="document-actions">
            <a className="terminal-link" href={githubProfile}>[GitHub profile]</a>
            <a className="terminal-link" href={archiveHref("COMMUNICATIONS")}>[Contact]</a>
          </div>
        </div>
        <dl className="record-details">
          <dt>Qualification</dt><dd>Bachelor of Information Technology</dd>
          <dt>Institution</dt><dd>RMIT University Vietnam</dd>
          <dt>Specialization</dt><dd>Web Development minor</dd>
        </dl>
      </section>

      <section className="document-section">
        <h2>Executive assessment</h2>
        <p>Subject is an Information Technology graduate with experience in full-stack development, backend systems, and AI-powered applications. Work includes document retrieval, semantic search, and collaboration within software development teams.</p>
      </section>

      <section className="document-section">
        <h2>Academic record</h2>
        <div className="academic-record">
          <span className="document-muted"><time dateTime="2022-10">Oct 2022</time> – <time dateTime="2026-08">Aug 2026</time></span>
          <div><strong>RMIT University Vietnam</strong><p>Bachelor of Information Technology<br />Minor in Web Development</p></div>
        </div>
      </section>

      <section className="document-section">
        <h2>Industry collaboration</h2>
        <p>Backend developer on BonBon AI, contributing to document retrieval and semantic search for a multi-agent virtual consultant.</p>
        <div className="document-actions">
          <a className="terminal-button" href={archiveHref("OPERATIONS") + "?q=BonBon"}>View operational record</a>
          <a className="terminal-link" href={archiveHref("CAPABILITIES")}>[Technical capabilities]</a>
        </div>
      </section>
    </div>
  );
}

function Capabilities() {
  return (
    <div className="capabilities-document">
      <p className="document-lead">Technical capabilities documented in personnel and project records.</p>
      <div className="capability-groups">
        {capabilityGroups.map(({ label, skills }) => (
          <section className="record-panel" key={label}>
            <h2 className="panel-heading">{label}</h2>
            <ul className="capability-list">
              {skills.map((skill) => {
                const evidence = operations.filter((operation) => operation.assets.includes(skill));
                return (
                  <li key={skill}>
                    <span>{skill}</span>
                    {evidence.length > 0 && (
                      <a className="terminal-link" href={archiveHref("OPERATIONS") + "?q=" + encodeURIComponent(skill)} aria-label={"View operations using " + skill}>
                        {evidence.map((operation) => operation.id).join(", ")} <span aria-hidden="true">›</span>
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function Communications({ hidden }: { hidden: boolean }) {
  return (
    <div className="communications-document" hidden={hidden}>
      <p className="document-lead">Recipient · To Bao Minh Hoang / TMH-001</p>
      <div className="record-panel channel-list">
        <a href={"mailto:" + contactEmail}><strong>Electronic mail</strong><span>{contactEmail}</span><span aria-hidden="true">›</span></a>
        <a href={githubProfile}><strong>GitHub</strong><span>github.com/Hoang-To</span><span aria-hidden="true">›</span></a>
        <a href={cvUrl} download="PERSONNEL_CV.PDF"><strong>Personnel CV</strong><span>Retrieve document</span><span aria-hidden="true">›</span></a>
      </div>
    </div>
  );
}

function DocumentExport() {
  return (
    <div className="export-document">
      <section className="record-panel">
        <header className="panel-heading">PERSONNEL_CV.PDF <span>PDF / PUBLIC</span></header>
        <div className="record-panel-body">
          <h2>To Bao Minh Hoang</h2>
          <p className="document-muted">Curriculum vitae · Professional and academic records</p>
          <div className="document-actions">
            <a className="terminal-button" href={cvUrl} download="PERSONNEL_CV.PDF">Download CV</a>
            <a className="terminal-link" href={cvUrl} target="_blank" rel="noreferrer">[Open PDF preview]</a>
          </div>
        </div>
      </section>
    </div>
  );
}

function SystemRecords() {
  return (
    <div className="system-document">
      <dl className="record-details record-panel system-details">
        <dt>Workstation</dt><dd>5th Directive / Terminal 05</dd>
        <dt>Archive access</dt><dd>Local · read only</dd>
        <dt>Index status</dt><dd>Partial recovery</dd>
      </dl>
      <details className="recovered-file">
        <summary>README.OLD</summary>
        <p>{recoveryNote}</p>
      </details>
    </div>
  );
}

function RecoveredArchive() {
  return (
    <div className="recovered-document">
      <p className="recovery-warning">WARNING / DIRECTORY ABSENT FROM MASTER INDEX</p>
      <p>{recoveryFiles.length} orphaned file records recovered.</p>
      {recoveryFiles.map((file) => (
        <details className="recovered-file" key={file.name}>
          <summary>{file.name}</summary>
          <p>{file.text}</p>
        </details>
      ))}
    </div>
  );
}
