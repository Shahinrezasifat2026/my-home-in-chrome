import React from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Bookmark } from '../../types';

interface Props {
  bookmarks: Bookmark[];
  onReorder: (ids: string[]) => void;
  renderItem: (bookmark: Bookmark) => React.ReactNode;
}

function SortableItem({ bookmark, renderItem }: { bookmark: Bookmark; renderItem: (b: Bookmark) => React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: bookmark.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative' as const,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {renderItem(bookmark)}
    </div>
  );
}

export function DragDropList({ bookmarks, onReorder, renderItem }: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const ids = bookmarks.map((b) => b.id);
    const oldIndex = ids.indexOf(active.id as string);
    const newIndex = ids.indexOf(over.id as string);
    if (oldIndex === -1 || newIndex === -1) return;

    ids.splice(oldIndex, 1);
    ids.splice(newIndex, 0, active.id as string);
    onReorder(ids);
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={bookmarks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {bookmarks.map((bookmark) => (
            <SortableItem key={bookmark.id} bookmark={bookmark} renderItem={renderItem} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
