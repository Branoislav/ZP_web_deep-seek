"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  isError,
  POLL_INTERVAL_MS,
  makeControlKey,
  ERROR_SENTINEL,
} from "@/lib/constants";

interface Control {
  key: string;
  type: string;
  disabled: boolean;
}

interface Entry {
  id: number;
  page: number;
  text1: string;
  text2: string;
}

interface EntriesResponse {
  hidden: boolean;
  entries: Entry[];
}

function prevPage(page: number): number {
  return ((page - 2 + 3) % 3) + 1;
}

function nextPage(page: number): number {
  return (page % 3) + 1;
}

export function SubpageContent({ pageNum }: { pageNum: number }) {
  const router = useRouter();
  const [text1, setText1] = useState("");
  const [text2, setText2] = useState("");
  const [controls, setControls] = useState<Record<string, Control>>({});
  const [entriesData, setEntriesData] = useState<EntriesResponse>({
    hidden: false,
    entries: [],
  });
  const prevTableDisabled = useRef(false);

  const prevField1Error = useRef(false);
  const prevField2Error = useRef(false);

  const field1Key = makeControlKey(pageNum, "field1");
  const field2Key = makeControlKey(pageNum, "field2");
  const submitKey = makeControlKey(pageNum, "submitBtn");
  const leftBtnKey = makeControlKey(pageNum, "leftBtn");
  const rightBtnKey = makeControlKey(pageNum, "rightBtn");
  const tableKey = makeControlKey(pageNum, "table");

  const field1Control = controls[field1Key];
  const field2Control = controls[field2Key];
  const submitControl = controls[submitKey];
  const leftBtnControl = controls[leftBtnKey];
  const rightBtnControl = controls[rightBtnKey];
  const tableControl = controls[tableKey];

  const error1 = isError(text1);
  const error2 = isError(text2);
  const pageHasError = error1 || error2;
  const tableDisabled = tableControl?.disabled ?? false;

  useEffect(() => {
    const poll = setInterval(async () => {
      const res = await fetch("/api/controls");
      if (res.ok) {
        const list: Control[] = await res.json();
        const map: Record<string, Control> = {};
        for (const c of list) map[c.key] = c;
        setControls(map);
      }
    }, POLL_INTERVAL_MS);

    let cancelled = false;

    fetch("/api/controls")
      .then((r) => r.json() as Promise<Control[]>)
      .then((list) => {
        if (cancelled) return;
        const map: Record<string, Control> = {};
        for (const c of list) map[c.key] = c;
        setControls(map);
      });

    fetch(`/api/entries?page=${pageNum}`)
      .then((r) => r.json() as Promise<EntriesResponse>)
      .then((data) => {
        if (cancelled) return;
        setEntriesData(data);
      });

    return () => {
      cancelled = true;
      clearInterval(poll);
    };
  }, [pageNum]);

  useEffect(() => {
    if (error1 && !prevField1Error.current) {
      fetch("/api/logs/error", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ page: pageNum, controlKey: field1Key }),
      });
    }
    if (error2 && !prevField2Error.current) {
      fetch("/api/logs/error", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ page: pageNum, controlKey: field2Key }),
      });
    }
    prevField1Error.current = error1;
    prevField2Error.current = error2;
  }, [error1, error2, pageNum, field1Key, field2Key]);

  useEffect(() => {
    const wasDisabled = prevTableDisabled.current;
    prevTableDisabled.current = tableDisabled;

    if (wasDisabled && !tableDisabled) {
      fetch(`/api/entries?page=${pageNum}`)
        .then((r) => r.json() as Promise<EntriesResponse>)
        .then((data) => {
          setEntriesData(data);
        });
    }
  }, [tableDisabled, pageNum]);

  async function handleSubmit() {
    const res = await fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page: pageNum, text1, text2 }),
    });
    if (res.ok) {
      setText1("");
      setText2("");
      const entriesRes = await fetch(`/api/entries?page=${pageNum}`);
      if (entriesRes.ok) {
        const data: EntriesResponse = await entriesRes.json();
        setEntriesData(data);
      }
    }
  }

  function goLeft() {
    router.push(`/${prevPage(pageNum)}`);
  }

  function goRight() {
    router.push(`/${nextPage(pageNum)}`);
  }

  const errorBtnClass = pageHasError
    ? "text-[var(--color-error)] border-[var(--color-error)]"
    : "";

  return (
    <div className="flex flex-col gap-8">
      <div className="flex gap-3">
        <button
          onClick={goLeft}
          disabled={leftBtnControl?.disabled}
          className={`flex-1 h-11 px-4 rounded-[6px] border border-[var(--color-border)] text-[var(--color-text)] text-sm font-medium bg-transparent hover:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2 focus:ring-offset-[var(--color-bg)] disabled:text-[var(--color-muted)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${errorBtnClass}`}
        >
          ← Prev
        </button>
        <button
          onClick={handleSubmit}
          disabled={submitControl?.disabled}
          className={`flex-1 h-11 px-4 rounded-[6px] border border-[var(--color-accent)] text-[var(--color-accent)] text-sm font-medium bg-transparent hover:bg-[var(--color-accent)]/10 focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2 focus:ring-offset-[var(--color-bg)] disabled:text-[var(--color-muted)] disabled:border-[var(--color-border)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${errorBtnClass}`}
        >
          Submit
        </button>
        <button
          onClick={goRight}
          disabled={rightBtnControl?.disabled}
          className={`flex-1 h-11 px-4 rounded-[6px] border border-[var(--color-border)] text-[var(--color-text)] text-sm font-medium bg-transparent hover:bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2 focus:ring-offset-[var(--color-bg)] disabled:text-[var(--color-muted)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${errorBtnClass}`}
        >
          Next →
        </button>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <label className="text-sm text-[var(--color-muted)] mb-1 block">Text 1</label>
          <input
            type="text"
            value={text1}
            onChange={(e) => setText1(e.target.value)}
            readOnly={field1Control?.disabled}
            placeholder={
              field1Control?.disabled ? "Disabled" : `Type "${ERROR_SENTINEL}" for error`
            }
            className="w-full h-11 px-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-sm placeholder:text-[var(--color-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-[var(--color-accent)] read-only:text-[var(--color-muted)] read-only:opacity-60 transition-colors"
          />
        </div>
        <div>
          <label className="text-sm text-[var(--color-muted)] mb-1 block">Text 2</label>
          <input
            type="text"
            value={text2}
            onChange={(e) => setText2(e.target.value)}
            readOnly={field2Control?.disabled}
            placeholder={
              field2Control?.disabled ? "Disabled" : `Type "${ERROR_SENTINEL}" for error`
            }
            className="w-full h-11 px-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-sm placeholder:text-[var(--color-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-[var(--color-accent)] read-only:text-[var(--color-muted)] read-only:opacity-60 transition-colors"
          />
        </div>
      </div>

      <div>
        <h2 className="text-sm font-medium text-[var(--color-muted)] mb-3">
          Entries (page {pageNum})
        </h2>
        {tableDisabled ? (
          <p className="text-sm text-[var(--color-muted)] italic">Content hidden</p>
        ) : entriesData.entries.length === 0 ? (
          <p className="text-sm text-[var(--color-muted)] italic">No entries yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[var(--color-muted)] border-b border-[var(--color-border)]">
                  <th className="text-left font-medium py-2 pr-4">#</th>
                  <th className="text-left font-medium py-2 pr-4">Text 1</th>
                  <th className="text-left font-medium py-2">Text 2</th>
                </tr>
              </thead>
              <tbody>
                {entriesData.entries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="border-b border-[var(--color-border)] last:border-0"
                  >
                    <td className="py-2 pr-4 text-[var(--color-muted)]">{entry.id}</td>
                    <td className="py-2 pr-4">{entry.text1}</td>
                    <td className="py-2">{entry.text2}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
