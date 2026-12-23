"use client";

import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";

type BoardMode = "move" | "crop" | "resize";

type ReferenceImage = {
  id: string;
  name: string;
  url: string;
  widthUnits: number;
  heightUnits: number;
  zoom: number;
  positionX: number;
  positionY: number;
};

type Interaction =
  | {
      type: "move";
      imageId: string;
      startX: number;
      startY: number;
      active: boolean;
      targetId: string | null;
    }
  | {
      type: "resize";
      imageId: string;
      startX: number;
      startY: number;
      widthUnits: number;
      heightUnits: number;
      cellWidth: number;
      rowStep: number;
      xDirection: number;
      yDirection: number;
    }
  | {
      type: "crop-zoom";
      imageId: string;
      startX: number;
      startY: number;
      zoom: number;
      xDirection: number;
      yDirection: number;
    }
  | {
      type: "crop-pan";
      imageId: string;
      startX: number;
      startY: number;
      positionX: number;
      positionY: number;
      width: number;
      height: number;
    };

const WIDTH_CLASSES: Record<number, string> = {
  1: "col-span-1 sm:col-span-3",
  2: "col-span-2 sm:col-span-6",
  3: "col-span-3 sm:col-span-9",
  4: "col-span-4 sm:col-span-12",
};

function createId() {
  return Math.random().toString(36).slice(2, 10);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function ModeIcon({ mode }: { mode: BoardMode }) {
  if (mode === "move") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 3.5 19.5 14l-7 .8-3.4 6.2L5 3.5Z" />
      </svg>
    );
  }

  if (mode === "crop") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 3v13a2 2 0 0 0 2 2h12M3 7h13a2 2 0 0 1 2 2v12" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3H3v5M3 3l7 7M16 21h5v-5m0 5-7-7M21 8V3h-5m5 0-7 7M3 16v5h5m-5 0 7-7" />
    </svg>
  );
}

export default function ReferenceBoard() {
  const [images, setImages] = useState<ReferenceImage[]>([]);
  const [mode, setMode] = useState<BoardMode>("move");
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draggingImageId, setDraggingImageId] = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const interactionRef = useRef<Interaction | null>(null);
  const objectUrlsRef = useRef(new Set<string>());

  useEffect(() => {
    const objectUrls = objectUrlsRef.current;
    return () => {
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
      objectUrls.clear();
    };
  }, []);

  function addFiles(files: FileList | File[]) {
    const selectedFiles = Array.from(files);
    const acceptedFiles = selectedFiles.filter((file) => file.type.startsWith("image/"));
    setError(
      acceptedFiles.length === selectedFiles.length
        ? ""
        : "Some files were skipped. Only image files can be added."
    );

    const addedImages = acceptedFiles.map((file): ReferenceImage => {
      const url = URL.createObjectURL(file);
      objectUrlsRef.current.add(url);
      return {
        id: createId(),
        name: file.name,
        url,
        widthUnits: 2,
        heightUnits: 9,
        zoom: 1,
        positionX: 50,
        positionY: 50,
      };
    });

    if (addedImages.length > 0) {
      setImages((current) => [...current, ...addedImages]);
      setSelectedImageId(addedImages[0].id);
    }
  }

  function updateImage(id: string, updates: Partial<Omit<ReferenceImage, "id" | "url">>) {
    setImages((current) =>
      current.map((image) => (image.id === id ? { ...image, ...updates } : image))
    );
  }

  function removeImage(imageId: string) {
    const image = images.find((item) => item.id === imageId);
    if (image) {
      URL.revokeObjectURL(image.url);
      objectUrlsRef.current.delete(image.url);
    }
    setImages((current) => current.filter((item) => item.id !== imageId));
    setSelectedImageId((current) => (current === imageId ? null : current));
  }

  function startInteraction(event: React.PointerEvent, interaction: Interaction) {
    event.preventDefault();
    event.stopPropagation();
    interactionRef.current = interaction;
    boardRef.current?.setPointerCapture(event.pointerId);
  }

  function startMove(event: React.PointerEvent, image: ReferenceImage) {
    if (mode !== "move") return;
    setSelectedImageId(image.id);
    startInteraction(event, {
      type: "move",
      imageId: image.id,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      targetId: null,
    });
  }

  function startResize(
    event: React.PointerEvent,
    image: ReferenceImage,
    xDirection: number,
    yDirection: number
  ) {
    if (!boardRef.current) return;
    const board = boardRef.current;
    const columns = window.innerWidth < 640 ? 4 : 12;
    const styles = getComputedStyle(board);
    const columnGap = Number.parseFloat(styles.columnGap) || 0;
    const rowGap = Number.parseFloat(styles.rowGap) || 0;
    const cellWidth = (board.clientWidth - columnGap * (columns - 1)) / columns;
    setSelectedImageId(image.id);
    startInteraction(event, {
      type: "resize",
      imageId: image.id,
      startX: event.clientX,
      startY: event.clientY,
      widthUnits: image.widthUnits,
      heightUnits: image.heightUnits,
      cellWidth,
      rowStep: 24 + rowGap,
      xDirection,
      yDirection,
    });
  }

  function startCropZoom(
    event: React.PointerEvent,
    image: ReferenceImage,
    xDirection: number,
    yDirection: number
  ) {
    setSelectedImageId(image.id);
    startInteraction(event, {
      type: "crop-zoom",
      imageId: image.id,
      startX: event.clientX,
      startY: event.clientY,
      zoom: image.zoom,
      xDirection,
      yDirection,
    });
  }

  function startCropPan(event: React.PointerEvent, image: ReferenceImage) {
    if (mode !== "crop") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    setSelectedImageId(image.id);
    startInteraction(event, {
      type: "crop-pan",
      imageId: image.id,
      startX: event.clientX,
      startY: event.clientY,
      positionX: image.positionX,
      positionY: image.positionY,
      width: bounds.width,
      height: bounds.height,
    });
  }

  function handleBoardPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const interaction = interactionRef.current;
    if (!interaction) return;

    const deltaX = event.clientX - interaction.startX;
    const deltaY = event.clientY - interaction.startY;

    if (interaction.type === "move") {
      if (!interaction.active && Math.hypot(deltaX, deltaY) < 5) return;
      interaction.active = true;
      const target = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>("[data-image-id]");
      interaction.targetId = target?.dataset.imageId ?? null;
      setDraggingImageId(interaction.imageId);
      setDropTargetId(interaction.targetId);
      return;
    }

    if (interaction.type === "resize") {
      updateImage(interaction.imageId, {
        widthUnits: clamp(
          interaction.widthUnits +
            Math.round((deltaX * interaction.xDirection) / interaction.cellWidth),
          1,
          4
        ),
        heightUnits: clamp(
          interaction.heightUnits +
            Math.round((deltaY * interaction.yDirection) / interaction.rowStep),
          4,
          20
        ),
      });
      return;
    }

    if (interaction.type === "crop-zoom") {
      const cropDelta =
        (deltaX * interaction.xDirection + deltaY * interaction.yDirection) / 180;
      updateImage(interaction.imageId, { zoom: clamp(interaction.zoom + cropDelta, 1, 4) });
      return;
    }

    updateImage(interaction.imageId, {
      positionX: clamp(interaction.positionX - (deltaX / interaction.width) * 100, 0, 100),
      positionY: clamp(interaction.positionY - (deltaY / interaction.height) * 100, 0, 100),
    });
  }

  function handleBoardPointerUp() {
    const interaction = interactionRef.current;
    if (interaction?.type === "move" && interaction.active && interaction.targetId) {
      setImages((current) => {
        const fromIndex = current.findIndex((image) => image.id === interaction.imageId);
        const toIndex = current.findIndex((image) => image.id === interaction.targetId);
        if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return current;

        const reordered = current.slice();
        const [movedImage] = reordered.splice(fromIndex, 1);
        reordered.splice(toIndex, 0, movedImage);
        return reordered;
      });
    }

    interactionRef.current = null;
    setDraggingImageId(null);
    setDropTargetId(null);
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (event.dataTransfer.files.length > 0) addFiles(event.dataTransfer.files);
  }

  function renderCropHandles(image: ReferenceImage) {
    const handles = [
      { position: "left-0 top-0", xDirection: -1, yDirection: -1, label: "top left" },
      { position: "right-0 top-0", xDirection: 1, yDirection: -1, label: "top right" },
      { position: "left-0 bottom-0", xDirection: -1, yDirection: 1, label: "bottom left" },
      { position: "right-0 bottom-0", xDirection: 1, yDirection: 1, label: "bottom right" },
    ];

    return handles.map((handle) => (
      <button
        key={handle.position}
        type="button"
        aria-label={`Drag ${handle.label} crop handle for ${image.name}`}
        onPointerDown={(event) =>
          startCropZoom(event, image, handle.xDirection, handle.yDirection)
        }
        className={`absolute ${handle.position} z-10 h-4 w-4 touch-none rounded-sm border-2 border-[var(--accent)] bg-white shadow`}
      />
    ));
  }

  return (
    <section className="mx-auto max-w-6xl p-4 sm:p-6">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-[var(--accent)]">Reference Board</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Arrange and adjust image references for your artwork.
          </p>
        </div>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="rounded border border-white/15 bg-blue-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-blue-700"
        >
          Add images
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files);
            event.target.value = "";
          }}
          aria-label="Choose reference images"
        />
      </header>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-label="Open image settings"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
          className="mr-2 rounded border border-white/15 px-3 py-2 transition-colors hover:bg-white/5"
        >
          <span aria-hidden="true">☰</span>
          <span className="ml-2 text-sm">Images & settings</span>
        </button>
        {(["move", "crop", "resize"] as const).map((toolMode) => (
          <button
            key={toolMode}
            type="button"
            aria-label={`${toolMode[0].toUpperCase()}${toolMode.slice(1)} mode`}
            aria-pressed={mode === toolMode}
            onClick={() => {
              setMode(toolMode);
              setSelectedImageId(null);
            }}
            className={`flex items-center gap-2 rounded border px-3 py-2 text-sm capitalize transition-colors ${
              mode === toolMode
                ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]"
                : "border-white/15 hover:bg-white/5"
            }`}
          >
            <ModeIcon mode={toolMode} />
            {toolMode}
          </button>
        ))}
        <span className="ml-auto hidden text-xs text-[var(--muted)] sm:block">
          {mode === "move" && "Drag a tile onto another to rearrange"}
          {mode === "crop" && "Drag an image to pan; drag a corner to crop"}
          {mode === "resize" && "Select a tile, then drag a corner handle"}
        </span>
      </div>

      {error && <p role="alert" className="mb-3 text-sm text-red-300">{error}</p>}

      <div
        ref={boardRef}
        onPointerMove={handleBoardPointerMove}
        onPointerUp={handleBoardPointerUp}
        onPointerCancel={handleBoardPointerUp}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        style={{ gridAutoRows: "24px" }}
        className="grid min-h-72 grid-cols-4 auto-rows-[24px] content-start gap-3 rounded-xl border border-dashed border-white/20 bg-white/[0.02] p-3 sm:grid-cols-12 sm:gap-4 sm:p-5"
      >
        {images.map((image) => {
          const isSelected = selectedImageId === image.id;
          const showHandles = isSelected && mode !== "move";

          return (
            <article
              key={image.id}
              data-image-id={image.id}
              onPointerDown={(event) => startMove(event, image)}
              onClick={() => setSelectedImageId(image.id)}
              style={{ gridRowEnd: `span ${image.heightUnits}` }}
              className={`group relative min-h-0 min-w-0 overflow-hidden rounded-lg border bg-black/30 transition-shadow ${
                WIDTH_CLASSES[image.widthUnits]
              } ${
                showHandles
                  ? "z-10 border-[var(--accent)] ring-2 ring-[var(--accent)]/60"
                  : "border-white/10"
              } ${dropTargetId === image.id ? "outline outline-2 outline-dashed outline-[var(--accent)]" : ""} ${
                draggingImageId === image.id ? "opacity-50" : ""
              } ${mode === "move" ? "cursor-grab active:cursor-grabbing" : ""}`}
            >
              <div
                onPointerDown={(event) => startCropPan(event, image)}
                style={{ touchAction: mode === "crop" ? "none" : "auto" }}
                className={`absolute inset-0 overflow-hidden ${
                  mode === "crop" ? "cursor-grab active:cursor-grabbing" : ""
                }`}
              >
                <Image
                  src={image.url}
                  alt={image.name}
                  draggable={false}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 100vw"
                  className="pointer-events-none object-cover"
                  style={{
                    objectPosition: `${image.positionX}% ${image.positionY}%`,
                    transform: `scale(${image.zoom})`,
                  }}
                />
              </div>

              {showHandles && mode === "crop" && renderCropHandles(image)}
              {showHandles && mode === "resize" && (
                <>
                  {[
                    { position: "left-0 top-0", xDirection: -1, yDirection: -1, label: "top left" },
                    { position: "right-0 top-0", xDirection: 1, yDirection: -1, label: "top right" },
                    { position: "left-0 bottom-0", xDirection: -1, yDirection: 1, label: "bottom left" },
                    { position: "right-0 bottom-0", xDirection: 1, yDirection: 1, label: "bottom right" },
                  ].map((handle) => (
                    <button
                      key={handle.position}
                      type="button"
                      aria-label={`Drag ${handle.label} resize handle for ${image.name}`}
                      onPointerDown={(event) =>
                        startResize(event, image, handle.xDirection, handle.yDirection)
                      }
                      className={`absolute ${handle.position} z-10 h-4 w-4 touch-none rounded-sm border-2 border-[var(--accent)] bg-white shadow`}
                    />
                  ))}
                </>
              )}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-8 text-xs text-white">
                {image.name}
              </div>
            </article>
          );
        })}

        {images.length === 0 && (
          <div className="col-span-4 flex min-h-64 flex-col items-center justify-center gap-3 text-center sm:col-span-12">
            <span className="text-5xl" aria-hidden="true">🖼️</span>
            <p className="font-semibold">Your reference board is empty</p>
            <p className="max-w-md text-sm text-[var(--muted)]">
              Add images from your device or drag and drop them here. Images are only displayed
              in this browser session and are not uploaded to a server.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded border border-white/15 px-4 py-2 transition-colors hover:bg-white/5"
            >
              Choose images
            </button>
          </div>
        )}
      </div>

      {images.length > 0 && (
        <p className="mt-3 text-xs text-[var(--muted)]">
          Images stay on this device for the current browser session. Refreshing the page clears
          the board.
        </p>
      )}

      {drawerOpen && (
        <div className="fixed inset-0 z-[80]">
          <button
            type="button"
            aria-label="Close image settings"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/70"
          />
          <aside
            aria-label="Reference image settings"
            className="absolute inset-y-0 left-0 flex w-[min(90vw,380px)] flex-col border-r border-white/10 bg-[var(--background)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <div>
                <h2 className="text-lg font-bold">Images & settings</h2>
                <p className="text-xs text-[var(--muted)]">{images.length} images on board</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded border border-white/15 px-3 py-1.5 hover:bg-white/5"
              >
                Close
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {images.length === 0 && (
                <p className="text-sm text-[var(--muted)]">Add images to see their settings here.</p>
              )}
              {images.map((image, index) => (
                <section
                  key={image.id}
                  className={`rounded-lg border p-3 ${
                    selectedImageId === image.id
                      ? "border-[var(--accent)] bg-white/[0.04]"
                      : "border-white/10"
                  }`}
                >
                  <div className="mb-3 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedImageId(image.id)}
                      aria-label={`Select image ${image.name} on board`}
                      className="relative h-14 w-14 shrink-0 overflow-hidden rounded border border-white/15"
                    >
                      <Image src={image.url} alt="" fill unoptimized sizes="56px" className="object-cover" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <label className="block text-xs text-[var(--muted)]" htmlFor={`reference-name-${image.id}`}>
                        Image {index + 1} name
                      </label>
                      <input
                        id={`reference-name-${image.id}`}
                        value={image.name}
                        onChange={(event) => updateImage(image.id, { name: event.target.value })}
                        className="mt-1 w-full rounded border border-white/15 bg-black/20 px-2 py-1.5 text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeImage(image.id)}
                      aria-label={`Remove ${image.name}`}
                      className="self-start rounded px-2 py-1 text-sm text-red-300 hover:bg-red-500/10"
                    >
                      ×
                    </button>
                  </div>

                  <label className="mb-3 block text-xs">
                    <span className="mb-1 flex justify-between">
                      <span>Tile width</span><span>{image.widthUnits}/4</span>
                    </span>
                    <input
                      type="range"
                      min="1"
                      max="4"
                      step="1"
                      value={image.widthUnits}
                      onChange={(event) => updateImage(image.id, { widthUnits: Number(event.target.value) })}
                      aria-label={`Tile width for ${image.name}`}
                      className="w-full accent-[var(--accent)]"
                    />
                  </label>

                  <label className="mb-3 block text-xs">
                    <span className="mb-1 flex justify-between">
                      <span>Tile height</span><span>{image.heightUnits}</span>
                    </span>
                    <input
                      type="range"
                      min="4"
                      max="20"
                      step="1"
                      value={image.heightUnits}
                      onChange={(event) => updateImage(image.id, { heightUnits: Number(event.target.value) })}
                      aria-label={`Tile height for ${image.name}`}
                      className="w-full accent-[var(--accent)]"
                    />
                  </label>

                  <label className="mb-3 block text-xs">
                    <span className="mb-1 flex justify-between">
                      <span>Crop zoom</span><span>{image.zoom.toFixed(1)}x</span>
                    </span>
                    <input
                      type="range"
                      min="1"
                      max="4"
                      step="0.1"
                      value={image.zoom}
                      onChange={(event) => updateImage(image.id, { zoom: Number(event.target.value) })}
                      aria-label={`Crop zoom for ${image.name}`}
                      className="w-full accent-[var(--accent)]"
                    />
                  </label>

                  <label className="mb-3 block text-xs">
                    <span className="mb-1 flex justify-between">
                      <span>Crop left / right</span><span>{image.positionX}%</span>
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={image.positionX}
                      onChange={(event) => updateImage(image.id, { positionX: Number(event.target.value) })}
                      aria-label={`Horizontal crop for ${image.name}`}
                      className="w-full accent-[var(--accent)]"
                    />
                  </label>

                  <label className="block text-xs">
                    <span className="mb-1 flex justify-between">
                      <span>Crop top / bottom</span><span>{image.positionY}%</span>
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={image.positionY}
                      onChange={(event) => updateImage(image.id, { positionY: Number(event.target.value) })}
                      aria-label={`Vertical crop for ${image.name}`}
                      className="w-full accent-[var(--accent)]"
                    />
                  </label>
                </section>
              ))}
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
