"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { KanbanBoard } from "@/components/admin/KanbanBoard";
import { LeadsListView } from "@/components/admin/LeadsListView";
import { LeadDrawer } from "@/components/admin/LeadDrawer";
import { AddLeadModal } from "@/components/admin/AddLeadModal";
import { updateLeadStageAction, importLeadsAction } from "@/app/actions/admin-leads";
import { toCsv, downloadCsv, parseCsv } from "@/lib/csv";
import { STAGE_LABELS } from "@/components/admin/LeadStageSelect";
import type { LeadWithProperty } from "@/lib/data/admin";
import type { LeadStage, Property } from "@/lib/supabase/types";

export function LeadsPageClient({
  initialLeads,
  properties,
}: {
  initialLeads: LeadWithProperty[];
  properties: Pick<Property, "id" | "title">[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [leads, setLeads] = useState(initialLeads);
  const [addOpen, setAddOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeLeadId = searchParams.get("lead");

  function openLead(id: string) {
    router.push(`/admin/leads?lead=${id}`, { scroll: false });
  }
  function closeLead() {
    router.push("/admin/leads", { scroll: false });
  }

  const refreshLeads = useCallback(() => {
    router.refresh();
  }, [router]);

  async function handleStageChange(leadId: string, stage: LeadStage) {
    let lostReason: string | undefined;
    if (stage === "CLOSED_LOST") {
      lostReason = window.prompt("Reason for losing this lead? (optional)") ?? undefined;
    }
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, stage } : l)));
    const res = await updateLeadStageAction(leadId, stage, lostReason);
    if (res.ok) {
      toast.success(`Moved to ${STAGE_LABELS[stage]}`);
      refreshLeads();
    } else {
      toast.error(res.error ?? "Could not update");
      setLeads(initialLeads);
    }
  }

  function handleExportCsv() {
    const rows: (string | number | null)[][] = [
      ["Name", "Phone", "Email", "Interested In", "Source", "Stage", "Date", "Follow-up", "Message"],
      ...leads.map((l) => [
        l.name,
        l.phone,
        l.email,
        l.properties?.title ?? "General enquiry",
        l.source,
        STAGE_LABELS[l.stage],
        new Date(l.created_at).toLocaleDateString("en-IN"),
        l.next_follow_up ?? "",
        l.message ?? "",
      ]),
    ];
    downloadCsv("leads-export.csv", toCsv(rows));
    toast.success("leads-export.csv downloaded.");
  }

  async function handleImportCsv(file: File) {
    const text = await file.text();
    const rows = parseCsv(text);
    if (rows.length === 0) {
      toast.error("No rows found in CSV.");
      return;
    }
    const mapped = rows.map((r) => ({
      name: r.Name || r.name || "",
      phone: r.Phone || r.phone || undefined,
      email: r.Email || r.email || undefined,
      source: r.Source || r.source || undefined,
    }));
    const res = await importLeadsAction(mapped);
    if (res.ok) {
      toast.success(`Imported ${mapped.filter((r) => r.name.trim()).length} leads.`);
      refreshLeads();
    } else {
      toast.error(res.error ?? "Import failed");
    }
  }

  const existingPhones = leads.map((l) => l.phone).filter((p): p is string => !!p);

  return (
    <div>
      <div className="flex items-center gap-3.5 mb-[22px] flex-wrap">
        <h1 className="font-serif-brand text-[27px]">Leads · CRM</h1>
        <div className="ml-auto flex gap-2 flex-wrap">
          <div className="flex border border-line rounded-[10px] overflow-hidden">
            <button
              onClick={() => setView("kanban")}
              className={`px-3.5 py-2 text-sm font-semibold ${view === "kanban" ? "bg-navy text-white" : "bg-white"}`}
            >
              Kanban
            </button>
            <button
              onClick={() => setView("list")}
              className={`px-3.5 py-2 text-sm font-semibold ${view === "list" ? "bg-navy text-white" : "bg-white"}`}
            >
              List
            </button>
          </div>
          <button onClick={() => setAddOpen(true)} className="bg-gold text-navy font-semibold rounded-[10px] px-4 py-2 text-sm">
            ＋ Add lead
          </button>
          <button onClick={handleExportCsv} className="bg-white border border-line rounded-[10px] px-4 py-2 text-sm font-semibold">
            ⬇ Export CSV
          </button>
          <button onClick={() => fileInputRef.current?.click()} className="bg-white border border-line rounded-[10px] px-4 py-2 text-sm font-semibold">
            ⬆ Import CSV
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) void handleImportCsv(e.target.files[0]);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {view === "kanban" ? (
        <KanbanBoard leads={leads} onCardClick={openLead} onStageChange={handleStageChange} />
      ) : (
        <LeadsListView leads={leads} onCardClick={openLead} onChanged={refreshLeads} />
      )}

      <LeadDrawer leadId={activeLeadId} onClose={closeLead} onChanged={refreshLeads} />
      <AddLeadModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreated={refreshLeads}
        properties={properties}
        existingPhones={existingPhones}
      />
    </div>
  );
}
