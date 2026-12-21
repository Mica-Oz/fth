"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import Icon from "@/app/ui/Icon";
import { useFth } from "@/app/lib/fth";
import { documents, OFFER } from "@/app/lib/sample";
import { UNLOCK_HREF } from "../_components/Paid";
import a from "../_components/app.module.css";
import d from "./page.module.css";

type Doc = { name: string; date: string; size: string; kind: string; pending?: boolean; uploaded?: boolean; href?: string };

const fmtSize = (b: number) => (b > 1024 * 1024 ? (b / 1024 / 1024).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB");
const KIND_ICON: Record<string, string> = { Signed: "pen", Receipt: "fax", Report: "chart", Uploaded: "upload" };

export default function DocumentsPage() {
  const fth = useFth();
  const { stage } = fth;
  const [uploadError, setUploadError] = useState("");
  const [sent, setSent] = useState(0);
  const [uploads, setUploads] = useState<Doc[]>([]);
  const [drag, setDrag] = useState(false);
  const [opened, setOpened] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const base: Doc[] = fth.documents
    ? fth.documents
    : stage === "authorize"
      ? []
      : documents
          .filter((x) => (stage === "received" || stage === "resign" ? x.kind === "Signed" : true))
          .map((x) => (x.kind === "Report" && stage !== "ready" ? { ...x, pending: true } : x));
  const list = [...uploads, ...base];
  // the report file comes with the paid full report; the free summary is view-only on the Report page
  const lockedDoc = (x: Doc) => x.kind === "Report" && !x.pending && !fth.purchase;

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    if (fth.mode === "live") {
      // live: stored on the case in Resolve Core, then shown from the refreshed document list
      setUploadError("");
      for (const f of list) {
        const r = await fth.uploadDocument(f);
        if (!r.ok) return setUploadError(r.error);
        setSent((n) => n + 1);
      }
      return;
    }
    const added = list.map((f) => ({ name: f.name, date: "Just now", size: fmtSize(f.size), kind: "Uploaded", uploaded: true }));
    setUploads((u) => [...added, ...u]);
  };

  return (
    <>
      <div className={a.head}>
        <div>
          <h2 className="h2">Documents</h2>
          <p>Everything tied to your case, in one place. Files are encrypted and only you and your enrolled agent can see them.</p>
        </div>
      </div>

      <div className={d.grid}>
        <section className={a.card}>
          <div className={a.cardHead}>
            <h3>Your files</h3>
            <span className="small mono">{list.length} files</span>
          </div>
          {list.length === 0 ? (
            <div className={d.empty}>
              <span className={d.emptyIc}>
                <Icon name="folder" size={22} />
              </span>
              <b>No documents yet</b>
              <p className="small">Your signed Form 8821 and IRS fax confirmation will appear here once you sign.</p>
              <Link href="/start" className="btn btn-primary btn-sm" style={{ marginTop: 16 }}>
                Sign Form 8821
              </Link>
            </div>
          ) : (
            <ul className={d.list}>
              {list.map((x) => (
                <li key={x.name + x.date}>
                  <span className={`${d.fi} ${x.kind === "Report" && !x.pending ? d.fiReport : ""}`}>
                    <Icon name={KIND_ICON[x.kind] ?? "doc"} size={16} />
                  </span>
                  <div className={d.meta}>
                    <b>{x.name}</b>
                    <small>
                      {x.pending ? (
                        "Being prepared"
                      ) : (
                        <>
                          PDF · <span className="mono">{x.size}</span> · {x.date}
                        </>
                      )}
                    </small>
                  </div>
                  <span className={`chip ${x.pending ? "chip-filed" : x.uploaded ? "chip-mint" : "chip-neutral"}`}>
                    {x.pending ? "Est. Dec 10" : x.kind}
                  </span>
                  <div className={d.acts}>
                    {x.pending ? (
                      <span className={d.na}>Not ready yet</span>
                    ) : lockedDoc(x) ? (
                      <Link href={UNLOCK_HREF} className="btn btn-primary btn-sm">
                        <Icon name="lock" /> Unlock for {OFFER.unlock.priceLabel}
                      </Link>
                    ) : (
                      <>
                        {x.href ? (
                          <>
                            <a className="btn btn-secondary btn-sm" href={x.href} target="_blank" rel="noreferrer" aria-label={`View ${x.name}`}>
                              <Icon name="eye" /> <span className={d.btnTx}>View</span>
                            </a>
                            <a className="btn btn-secondary btn-sm" href={x.href} download aria-label={`Download ${x.name}`}>
                              <Icon name="download" />
                            </a>
                          </>
                        ) : (
                          <>
                            <button className="btn btn-secondary btn-sm" onClick={() => setOpened(x.name)} aria-label={`View ${x.name}`}>
                              <Icon name="eye" /> <span className={d.btnTx}>View</span>
                            </button>
                            <button className="btn btn-secondary btn-sm" aria-label={`Download ${x.name}`}>
                              <Icon name="download" />
                            </button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {opened && (
            <div className={d.viewer} role="status">
              <Icon name="info" size={16} />
              <span>
                Opening <b>{opened}</b> in a secure viewer. (Prototype: no file is attached.)
              </span>
              <button className="btn btn-quiet btn-sm" onClick={() => setOpened(null)}>
                Dismiss
              </button>
            </div>
          )}
        </section>

        <div className={a.stack}>
          <section className={`${a.card} ${a.cardPad}`}>
            <h3 className="h4">Upload an IRS notice</h3>
            <p className="small" style={{ marginTop: 6 }}>
              Got a letter from the IRS? Add a photo or PDF and James will match it to your transcripts. Look for the notice number in the top or
              bottom right corner, such as CP504 or LT11.
            </p>
            <label
              className={`${d.drop} ${drag ? d.dropOn : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                add(e.dataTransfer.files);
              }}
            >
              <input ref={input} type="file" accept=".pdf,image/*" multiple className="sr-only" onChange={(e) => add(e.target.files)} />
              <span className={d.dropIc}>
                <Icon name="upload" size={20} />
              </span>
              <b>Drag files here, or choose files</b>
              <small>PDF, JPG or PNG, up to 20 MB each</small>
            </label>
            {uploads.length + sent > 0 && (
              <div className="notice notice-mint" style={{ marginTop: 14 }}>
                <Icon name="check" />
                <span>
                  {uploads.length + sent} {uploads.length + sent === 1 ? "file" : "files"} uploaded. James will review{" "}
                  {uploads.length + sent === 1 ? "it" : "them"} within one business day.
                </span>
              </div>
            )}
            {uploadError && (
              <div className="notice notice-rose" role="alert" style={{ marginTop: 14 }}>
                <Icon name="alert" />
                <span>{uploadError}</span>
              </div>
            )}
          </section>
          <div className="notice notice-blue">
            <Icon name="lock" />
            <span>Files are encrypted in transit and at rest. We never share them without your permission.</span>
          </div>
        </div>
      </div>
    </>
  );
}
