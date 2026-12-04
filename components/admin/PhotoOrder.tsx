'use client';

import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, rectSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Star } from 'lucide-react';

/** A photo with an id that stays stable while it moves (the same URL can appear twice in a listing). */
export type PhotoItem = { id: string; url: string };

function Tile({ item, index, onMakeCover }: { item: PhotoItem; index: number; onMakeCover: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : ('auto' as const),
  };
  return (
    <div ref={setNodeRef} style={style} className="relative aspect-[4/3] rounded-lg overflow-hidden group bg-gray-100">
      <img src={item.url} alt={`Photo ${index + 1}`} loading="lazy" className="w-full h-full object-cover" />
      <div {...attributes} {...listeners} className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing" aria-label={`Move photo ${index + 1}`}>
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
          <GripVertical className="w-6 h-6 text-white opacity-0 group-hover:opacity-80 transition-opacity drop-shadow" />
        </div>
      </div>
      <span className="absolute top-1.5 left-1.5 z-20 bg-gray-900/75 text-white w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold">
        {index + 1}
      </span>
      {index === 0 ? (
        <span className="absolute bottom-1.5 left-1.5 z-20 px-1.5 py-0.5 bg-amber-500 text-white text-[11px] font-medium rounded">Cover</span>
      ) : (
        <button
          type="button"
          onClick={onMakeCover}
          title="Make this the cover photo"
          className="absolute bottom-1.5 right-1.5 z-20 flex items-center gap-1 px-1.5 py-0.5 bg-white/90 text-gray-800 text-[11px] font-medium rounded opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Star className="w-3 h-3" /> Cover
        </button>
      )}
    </div>
  );
}

export default function PhotoOrder({ items, onChange }: { items: PhotoItem[]; onChange: (items: PhotoItem[]) => void }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = items.findIndex((i) => i.id === active.id);
    const to = items.findIndex((i) => i.id === over.id);
    if (from >= 0 && to >= 0) onChange(arrayMove(items, from, to));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={items.map((i) => i.id)} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-72 overflow-y-auto pr-1">
          {items.map((item, idx) => (
            <Tile key={item.id} item={item} index={idx} onMakeCover={() => onChange(arrayMove(items, idx, 0))} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
