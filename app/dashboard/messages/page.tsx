"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/app/ui/Icon";
import { useFth } from "@/app/lib/fth";
import { specialist, taxpayer } from "@/app/lib/sample";
import a from "../_components/app.module.css";
import m from "./page.module.css";

type Msg = { id: number; from: "agent" | "me"; when: string; text: string };

const SEED: Msg[] = [
  {
    id: 1,
    from: "agent",
    when: "Dec 3, 9:05 AM",
    text: `Hi ${taxpayer.firstName}, I'm ${specialist.name}, the ${specialist.title} assigned to your case. Your Form 8821 goes to the IRS today, and I'll review your transcripts as soon as they arrive.`,
  },
  {
    id: 2,
    from: "agent",
    when: "Dec 3, 9:06 AM",
    text: "If you've received any letters from the IRS, upload them under Documents. They help me match notices to the right tax year.",
  },
  { id: 3, from: "me", when: "Dec 3, 12:41 PM", text: "Thanks. I got a letter in October that said CP504 at the top. Is that bad?" },
  {
    id: 4,
    from: "agent",
    when: "Dec 3, 2:20 PM",
    text: "It's a notice of intent to levy, so it's worth acting on, but it isn't an emergency today. It usually means the IRS can take a state tax refund first. Once we see your full record, we'll talk through options that stop collection.",
  },
];

const READY_MSG: Msg = {
  id: 5,
  from: "agent",
  when: "Dec 10, 10:12 AM",
  text: "Your report is ready. The short version: you owe $27,480.12 across 2018, 2019 and 2021, and 2022 and 2023 still need returns. You likely qualify for a payment plan. Want to book a call this week?",
};

export default function MessagesPage() {
  // Messaging isn't in Resolve Core yet: the thread is sample copy in both modes, and replies stay on this page.
  const { stage, mode } = useFth();
  const [msgs, setMsgs] = useState<Msg[]>(() => SEED);
  const [draft, setDraft] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  const thread = stage === "ready" && mode === "prototype" ? [...msgs.slice(0, SEED.length), READY_MSG, ...msgs.slice(SEED.length)] : msgs;

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs.length]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const when = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    setMsgs((x) => [...x, { id: Date.now(), from: "me", when: `Today, ${when}`, text }]);
    setDraft("");
  };

  const lastMine = thread[thread.length - 1]?.from === "me" && thread.length > SEED.length;

  return (
    <>
      <div className={a.head}>
        <div>
          <h2 className="h2">Messages</h2>
          <p>A secure line to James, your Sr. Compliance Director. Replies usually arrive within one business day.</p>
        </div>
      </div>

      <section className={`${a.card} ${m.box}`}>
        <header className={m.top}>
          <span className="avatar">{specialist.initials}</span>
          <div>
            <b>{specialist.name}</b>
            <small>{specialist.title} · Legal Tax Defense</small>
          </div>
          <span className={m.secure}>
            <Icon name="lock" size={14} /> Encrypted
          </span>
        </header>

        <div className={m.thread} aria-live="polite">
          {thread.map((x, i) => (
            <div key={x.id} className={`${m.row} ${x.from === "me" ? m.mine : ""}`}>
              {x.from === "agent" && (thread[i - 1]?.from !== "agent" ? <span className={m.av}>{specialist.initials}</span> : <span className={m.avGap} />)}
              <div className={m.bubbleWrap}>
                <div className={m.bubble}>{x.text}</div>
                <time className={m.when}>{x.when}</time>
              </div>
            </div>
          ))}
          {lastMine && <p className={m.sentNote}>Sent. James usually replies within one business day.</p>}
          <div ref={end} />
        </div>

        <form className={m.composer} onSubmit={send}>
          <label htmlFor="msg" className="sr-only">
            Message to {specialist.name}
          </label>
          <textarea
            id="msg"
            className={`textarea ${m.input}`}
            rows={2}
            placeholder={`Write to ${specialist.name.split(" ")[0]}…`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) send(e);
            }}
          />
          <div className={m.compFoot}>
            <span className="fine">Don&apos;t include your full SSN. Press Enter to send, Shift + Enter for a new line.</span>
            <button className="btn btn-primary btn-sm" type="submit" disabled={!draft.trim()}>
              Send <Icon name="arrow" />
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
