"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  uploadPropertyImageAction,
  deletePropertyImageAction,
  reorderPropertyImagesAction,
} from "@/app/actions/admin-properties";
import type { PropertyImage } from "@/lib/supabase/types";

interface LocalImage {
  id: string;
  url: string;
  uploading?: boolean;
}

export function ImageUploader({
  propertyId,
  initialImages,
}: {
  propertyId: string;
  initialImages: PropertyImage[];
}) {
  const [images, setImages] = useState<LocalImage[]>(
    [...initialImages].sort((a, b) => a.sort_order - b.sort_order).map((i) => ({ id: i.id, url: i.public_url }))
  );
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const router = useRouter();

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const tempIds: string[] = [];
      for (const file of Array.from(files)) {
        const previewUrl = URL.createObjectURL(file);
        const tempId = `temp-${Date.now()}-${Math.random()}`;
        tempIds.push(tempId);
        setImages((prev) => [...prev, { id: tempId, url: previewUrl, uploading: true }]);

        const formData = new FormData();
        formData.append("file", file);
        const res = await uploadPropertyImageAction(propertyId, formData);

        if (!res.ok) {
          toast.error(res.error ?? "Upload failed");
        }
      }
      // Re-sync from server so uploaded images get their real ids/URLs and
      // reordering/removal works against the actual property_images rows.
      setImages((prev) => prev.filter((img) => !tempIds.includes(img.id)));
      router.refresh();
    },
    [propertyId, router]
  );

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) void handleFiles(e.dataTransfer.files);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = images.findIndex((i) => i.id === active.id);
    const newIndex = images.findIndex((i) => i.id === over.id);
    const reordered = arrayMove(images, oldIndex, newIndex);
    setImages(reordered);
    const res = await reorderPropertyImagesAction(reordered.map((i) => i.id));
    if (!res.ok) toast.error(res.error ?? "Could not reorder images");
  }

  async function handleRemove(id: string) {
    setImages((prev) => prev.filter((img) => img.id !== id));
    const res = await deletePropertyImageAction(id);
    if (!res.ok) toast.error(res.error ?? "Could not remove image");
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-[14px] p-8 text-center cursor-pointer transition ${
          dragOver ? "border-gold bg-gold-soft" : "border-line bg-bg"
        }`}
      >
        <p className="text-sm text-muted">Drag &amp; drop images here, or click to choose files.</p>
        <p className="text-xs text-muted mt-1">Up to 5MB each · JPEG, PNG, WEBP, AVIF</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) void handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {images.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={images.map((i) => i.id)} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3 mt-4">
              {images.map((img, idx) => (
                <SortableImage
                  key={img.id}
                  image={img}
                  isPrimary={idx === 0}
                  onRemove={() => handleRemove(img.id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}

function SortableImage({
  image,
  isPrimary,
  onRemove,
}: {
  image: LocalImage;
  isPrimary: boolean;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: image.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="relative rounded-[10px] overflow-hidden border border-line bg-bg aspect-[4/3] cursor-grab"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.url} alt="" className={`w-full h-full object-cover ${image.uploading ? "opacity-50" : ""}`} />
      {isPrimary && (
        <span className="absolute top-1.5 left-1.5 bg-gold text-navy text-[10px] font-bold px-2 py-0.5 rounded-full">
          Primary
        </span>
      )}
      {image.uploading && (
        <span className="absolute inset-0 flex items-center justify-center text-xs text-white bg-black/30">
          Uploading…
        </span>
      )}
      {!image.uploading && (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="absolute top-1.5 right-1.5 bg-red-bg text-red text-xs rounded-full w-6 h-6 flex items-center justify-center"
        >
          ✕
        </button>
      )}
    </div>
  );
}
