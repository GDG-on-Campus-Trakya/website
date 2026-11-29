"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AboutLightbox({
  selectedImage,
  selectedIndex,
  totalImages,
  onClose,
  onPrevious,
  onNext,
}) {
  // Swipe between photos: the image follows a fifth of the drag, then snaps back.
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartX = useRef(null);

  const handlePointerDown = (event) => {
    dragStartX.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    if (dragStartX.current === null) return;
    setDragOffset((event.clientX - dragStartX.current) * 0.2);
  };

  const handlePointerUp = (event) => {
    if (dragStartX.current === null) return;
    const swipeThreshold = 50;
    const offset = event.clientX - dragStartX.current;
    dragStartX.current = null;
    setDragOffset(0);

    if (offset > swipeThreshold) {
      onPrevious();
    } else if (offset < -swipeThreshold) {
      onNext();
    }
  };

  const handlePointerCancel = () => {
    dragStartX.current = null;
    setDragOffset(0);
  };

  return (
    <Dialog
      open={Boolean(selectedImage)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-3xl gap-0 p-0">
        <div className="min-w-0 py-4 pl-5 pr-16">
          <DialogTitle className="truncate">{selectedImage?.title}</DialogTitle>
          <DialogDescription className="font-outlier tabular-nums">
            {selectedIndex + 1} / {totalImages}
          </DialogDescription>
        </div>

        <div className="relative h-[60dvh] overflow-hidden bg-paper-2">
          {selectedImage && (
            <div
              key={selectedIndex}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerCancel}
              style={{ transform: `translateX(${dragOffset}px)` }}
              className={`relative h-full w-full cursor-grab touch-pan-y select-none active:cursor-grabbing ${
                dragOffset === 0 ? "transition-transform duration-short ease-out" : ""
              }`}
            >
              <Image
                src={selectedImage.src}
                alt={selectedImage.title}
                fill
                unoptimized
                sizes="(min-width: 768px) 768px, 100vw"
                className="pointer-events-none object-contain"
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-rule p-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onPrevious}
            aria-label="Previous image"
          >
            <ChevronLeft />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onNext}
            aria-label="Next image"
          >
            <ChevronRight />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
