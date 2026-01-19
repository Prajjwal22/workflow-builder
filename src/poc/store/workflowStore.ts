import { create } from "zustand";
import type { WorkflowRecord, WorkflowDefinition } from "../models/types";
import { SAMPLE_DRAFT } from "../data/sampleWorkflow";

const STORAGE_KEY = "us_tax_corp_poc_workflows_v1";

function nowIso() {
  return new Date().toISOString();
}

function clone<T>(x: T): T {
  // structuredClone is fine in modern browsers; fallback for safety:
  return typeof structuredClone === "function" ? structuredClone(x) : JSON.parse(JSON.stringify(x));
}

type State = {
  record: WorkflowRecord;
  activeVersion: number;
  setActiveVersion: (v: number) => void;

  getActiveDraft: () => WorkflowDefinition | null;
  getLatestPublished: () => WorkflowDefinition | null;

  updateDraft: (updater: (def: WorkflowDefinition) => WorkflowDefinition) => void;
  publishActiveDraft: () => void;

  load: () => void;
  save: () => void;
  resetToSample: () => void;
};

function createInitialRecord(): WorkflowRecord {
  const def = clone(SAMPLE_DRAFT);
  return {
    workflowId: def.id,
    name: def.name,
    versions: [
      {
        version: 1,
        status: "draft",
        createdAt: nowIso(),
        definition: def,
      },
    ],
  };
}

export const useWorkflowStore = create<State>((set, get) => ({
  record: createInitialRecord(),
  activeVersion: 1,

  setActiveVersion: (v) => set({ activeVersion: v }),

  getActiveDraft: () => {
    const { record, activeVersion } = get();
    const v = record.versions.find((x) => x.version === activeVersion);
    if (!v || v.status !== "draft") return null;
    return v.definition;
  },

  getLatestPublished: () => {
    const { record } = get();
    const published = record.versions.filter((v) => v.status === "published");
    if (published.length === 0) return null;
    const latest = published.sort((a, b) => b.version - a.version)[0];
    return latest.definition;
  },

  updateDraft: (updater) => {
    const st = get();
    const idx = st.record.versions.findIndex((x) => x.version === st.activeVersion);
    if (idx === -1) return;

    const cur = st.record.versions[idx];
    if (cur.status !== "draft") return;

    const updatedDef = updater(clone(cur.definition));
    const versions = st.record.versions.slice();
    versions[idx] = { ...cur, definition: updatedDef };

    set({ record: { ...st.record, versions } });
    get().save();
  },

  publishActiveDraft: () => {
    const st = get();
    const idx = st.record.versions.findIndex((x) => x.version === st.activeVersion);
    if (idx === -1) return;

    const cur = st.record.versions[idx];
    if (cur.status !== "draft") return;

    const publishedDef = clone(cur.definition);
    publishedDef.status = "published";

    const publishedVersion = {
      ...cur,
      status: "published" as const,
      publishedAt: nowIso(),
      definition: publishedDef,
    };

    const nextDraftDef = clone(publishedDef);
    nextDraftDef.status = "draft";
    nextDraftDef.version = cur.version + 1;

    const nextDraftVersion = {
      version: cur.version + 1,
      status: "draft" as const,
      createdAt: nowIso(),
      definition: nextDraftDef,
    };

    const versions = st.record.versions.slice();
    versions[idx] = publishedVersion;
    versions.push(nextDraftVersion);

    set({ record: { ...st.record, versions }, activeVersion: nextDraftVersion.version });
    get().save();
  },

  load: () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as WorkflowRecord;
    const latest = parsed.versions.sort((a, b) => a.version - b.version).at(-1)?.version ?? 1;
    set({ record: parsed, activeVersion: latest });
  },

  save: () => {
    const st = get();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(st.record));
  },

  resetToSample: () => {
    const rec = createInitialRecord();
    set({ record: rec, activeVersion: 1 });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rec));
  },
}));
