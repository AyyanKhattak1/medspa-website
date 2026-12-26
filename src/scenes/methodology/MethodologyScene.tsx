"use client";

import Image from "next/image";
import { type MutableRefObject, useEffect, useRef } from "react";
import styles from "./MethodologyScene.module.css";

interface MethodologySceneProps {
  progressRef: MutableRefObject<number>;
  renderRequestRef?: MutableRefObject<(() => void) | null>;
  staticMode?: boolean;
  simplified?: boolean;
}

interface Tile {
  column: number;
  row: number;
  rank: number;
  offsetX: number;
  offsetY: number;
  rotation: number;
}

const IMAGE_PATH = "/images/methodology/clinic-final.png";
const COLUMNS = 6;
const ROWS = 5;
const CLINIC_CROP_START = 0.352;

function seededNoise(seed: number) {
  return Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1;
}

const TILES: Tile[] = Array.from({ length: COLUMNS * ROWS }, (_, index) => {
  const column = index % COLUMNS;
  const row = Math.floor(index / COLUMNS);

  return {
    column,
    row,
    rank: seededNoise(index + 2.7),
    offsetX: (seededNoise(index + 17.1) - 0.5) * 42,
    offsetY: (seededNoise(index + 31.9) - 0.5) * 34,
    rotation: (seededNoise(index + 51.4) - 0.5) * 0.038,
  };
});

function clamp(value: number, minimum = 0, maximum = 1) {
  return Math.min(maximum, Math.max(minimum, value));
}

function smoothRange(start: number, end: number, value: number) {
  const normalized = clamp((value - start) / (end - start));
  return normalized * normalized * (3 - 2 * normalized);
}

function getClinicCrop(
  imageWidth: number,
  imageHeight: number,
  destinationAspect: number,
  zoom = 1
) {
  const regionX = imageWidth * CLINIC_CROP_START;
  const regionWidth = imageWidth - regionX;
  const regionHeight = imageHeight;
  const regionAspect = regionWidth / regionHeight;

  let width = regionWidth;
  let height = regionHeight;
  let x = regionX;
  let y = 0;

  if (regionAspect > destinationAspect) {
    width = regionHeight * destinationAspect;
    x = regionX + (regionWidth - width) * 0.58;
  } else {
    height = regionWidth / destinationAspect;
    y = (regionHeight - height) * 0.42;
  }

  const zoomedWidth = width / zoom;
  const zoomedHeight = height / zoom;

  return {
    x: x + (width - zoomedWidth) * 0.54,
    y: y + (height - zoomedHeight) * 0.46,
    width: zoomedWidth,
    height: zoomedHeight,
  };
}

function drawScene(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number,
  progress: number,
  simplified: boolean
) {
  const entryProgress = 0.78 + smoothRange(0.025, 0.14, progress) * 0.22;
  const designProgress = smoothRange(0.28, 0.45, progress);
  const refineProgress = smoothRange(0.69, 0.84, progress);
  const assemblyProgress = clamp(designProgress + refineProgress);
  const visibleThreshold = 0.25 + designProgress * 0.49 + refineProgress * 0.26;
  const destinationAspect = width / height;
  const settleZoom = 1 + (1 - refineProgress) * 0.018;
  const crop = getClinicCrop(
    image.naturalWidth,
    image.naturalHeight,
    destinationAspect,
    settleZoom
  );

  context.clearRect(0, 0, width, height);
  context.fillStyle = "#e9e3da";
  context.fillRect(0, 0, width, height);

  if (designProgress > 0.01 && refineProgress < 0.99) {
    context.save();
    context.globalAlpha = designProgress * 0.09 * (1 - refineProgress);
    context.filter = "grayscale(72%) saturate(58%) contrast(96%)";
    context.drawImage(
      image,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      0,
      0,
      width,
      height
    );
    context.restore();
  }

  const cellWidth = width / COLUMNS;
  const cellHeight = height / ROWS;
  const sourceCellWidth = crop.width / COLUMNS;
  const sourceCellHeight = crop.height / ROWS;
  const fragmentScale = simplified ? 0.6 : 1;

  context.save();
  context.filter = `grayscale(${Math.round(
    76 - designProgress * 53
  )}%) saturate(${Math.round(50 + designProgress * 38)}%) contrast(97%)`;

  for (const tile of TILES) {
    const tileReveal = smoothRange(tile.rank - 0.085, tile.rank + 0.085, visibleThreshold);
    const alpha = tileReveal * entryProgress * (1 - refineProgress);
    const gap = (7.5 - designProgress * 7.15) * (1 - refineProgress);
    const offsetStrength = (1 - assemblyProgress) * fragmentScale;
    const destinationX = tile.column * cellWidth + gap * 0.5;
    const destinationY = tile.row * cellHeight + gap * 0.5;
    const tileWidth = cellWidth - gap;
    const tileHeight = cellHeight - gap;
    const centerX = destinationX + tileWidth * 0.5 + tile.offsetX * offsetStrength;
    const centerY = destinationY + tileHeight * 0.5 + tile.offsetY * offsetStrength;

    if (alpha < 0.008) continue;

    context.save();
    context.globalAlpha = alpha;
    context.translate(centerX, centerY);
    context.rotate(tile.rotation * (1 - assemblyProgress));
    context.drawImage(
      image,
      crop.x + tile.column * sourceCellWidth,
      crop.y + tile.row * sourceCellHeight,
      sourceCellWidth,
      sourceCellHeight,
      -tileWidth * 0.5,
      -tileHeight * 0.5,
      tileWidth,
      tileHeight
    );
    context.restore();

  }
  context.restore();

  if (refineProgress > 0.001) {
    context.save();
    context.globalAlpha = refineProgress;
    context.filter = `saturate(${Math.round(88 + refineProgress * 12)}%) contrast(99%)`;
    context.drawImage(
      image,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      0,
      0,
      width,
      height
    );
    context.restore();
  }
}

export default function MethodologyScene({
  progressRef,
  renderRequestRef,
  staticMode = false,
  simplified = false,
}: MethodologySceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (staticMode) return;

    const root = rootRef.current;
    const canvas = canvasRef.current;
    const image = imageRef.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!root || !canvas || !image || !context) return;

    let width = 0;
    let height = 0;

    const render = () => {
      if (image.complete && image.naturalWidth > 0) {
        drawScene(context, image, width, height, progressRef.current, simplified);
      }
    };

    const resize = () => {
      const bounds = root.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      const dpr = Math.min(window.devicePixelRatio || 1, simplified ? 1 : 1.2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";

      render();
    };

    const resizeObserver = new ResizeObserver(resize);
    const handleImageLoad = () => resize();

    if (renderRequestRef) renderRequestRef.current = render;
    resize();
    resizeObserver.observe(root);
    image.addEventListener("load", handleImageLoad);

    return () => {
      resizeObserver.disconnect();
      image.removeEventListener("load", handleImageLoad);
      if (renderRequestRef?.current === render) renderRequestRef.current = null;
    };
  }, [progressRef, renderRequestRef, simplified, staticMode]);

  return (
    <div
      ref={rootRef}
      className={styles.root}
      data-static={staticMode ? "true" : "false"}
    >
      <Image
        ref={imageRef}
        className={styles.fallbackImage}
        src={IMAGE_PATH}
        alt="A serene ELAN treatment room finished in warm stone and natural wood"
        fill
        unoptimized
        sizes="(max-width: 767px) calc(100vw - 40px), 57vw"
      />
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      <span className={styles.edge} aria-hidden="true" />
    </div>
  );
}
