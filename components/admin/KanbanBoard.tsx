"use client";

import { DndContext, DragOverlay, PointerSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent, type DragStartEvent } from "@dnd-kit/core";
import { useState } from "react";
import { LeadCard } from "@/components/admin/LeadCard";
import { STAGES, STAGE_LABELS } from "@/components/admin/LeadStageSelect";
import type { LeadWithProperty } from "@/lib/data/admin";
import type { LeadStage } from "@/lib/supabase/types";

function DraggableCard({ lead, onClick }: { lead: LeadWithProperty; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: lead.id });
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={{
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        opacity: isDragging ? 0.4 : 1,
      }}
    >
      <LeadCard lead={lead} onClick={onClick} />
    </div>
  );
}

function DroppableColumn({ stage, children }: { stage: LeadStage; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  return (
    <div ref={setNodeRef} className={`bg-[#F1EFE8] rounded-[14px] p-3 min-h-[180px] ${isOver ? "ring-2 ring-gold" : ""}`}>
      {children}
    </div>
  );
}

export function KanbanBoard({
  leads,
  onCardClick,
  onStageChange,
}: {
  leads: LeadWithProperty[];
  onCardClick: (leadId: string) => void;
  onStageChange: (leadId: string, stage: LeadStage) => void;
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const [activeId, setActiveId] = useState<string | null>(null);

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    const lead = leads.find((l) => l.id === active.id);
    const newStage = over.id as LeadStage;
    if (lead && lead.stage !== newStage) {
      onStageChange(lead.id, newStage);
    }
  }

  const activeLead = activeId ? leads.find((l) => l.id === activeId) : null;

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 overflow-x-auto items-start pb-2">
        {STAGES.map((stage) => {
          const cards = leads.filter((l) => l.stage === stage);
          return (
            <DroppableColumn key={stage} stage={stage}>
              <h4 className="font-mono-brand text-[11px] tracking-[.11em] uppercase flex justify-between pb-2.5 px-1 text-[#4b5263]">
                {STAGE_LABELS[stage]}
                <span className="bg-white rounded-full px-2 text-[11px]">{cards.length}</span>
              </h4>
              {cards.map((lead) => (
                <DraggableCard key={lead.id} lead={lead} onClick={() => onCardClick(lead.id)} />
              ))}
              {cards.length === 0 && <p className="text-muted text-xs px-1.5">—</p>}
            </DroppableColumn>
          );
        })}
      </div>
      <DragOverlay>{activeLead ? <LeadCard lead={activeLead} /> : null}</DragOverlay>
    </DndContext>
  );
}
