"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { MapWorld } from "@/lib/map-world";
import type { WorldNodeView } from "@/components/WorldMap3D";

type MapMinimapProps = {
  world: MapWorld;
  playerRef: RefObject<{ x: number; z: number; heading: number }>;
  nodes: WorldNodeView[];
  selected: number;
};

const SIZE = 148;
const CENTER = SIZE / 2;
const MAP_RADIUS = 66;

function padColor(node: WorldNodeView, world: MapWorld): string {
  if (node.completed) return world.palette.accent;
  if (node.isNext) return world.palette.accent;
  if (node.unlocked) return world.palette.sand;
  return "#6E7368";
}

export function MapMinimap({ world, playerRef, nodes, selected }: MapMinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dataRef = useRef({ nodes, selected });

  useEffect(() => {
    dataRef.current = { nodes, selected };
  }, [nodes, selected]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const scale = (MAP_RADIUS - 6) / world.islandRadius;
    const toScreen = (x: number, z: number) => ({
      x: CENTER + x * scale,
      y: CENTER + z * scale,
    });

    let frame = 0;
    let running = true;

    const draw = () => {
      context.clearRect(0, 0, SIZE, SIZE);

      context.beginPath();
      context.arc(CENTER, CENTER, MAP_RADIUS, 0, Math.PI * 2);
      context.fillStyle = world.palette.water;
      context.fill();

      context.beginPath();
      context.arc(CENTER, CENTER, world.islandRadius * scale, 0, Math.PI * 2);
      context.fillStyle = world.palette.sand;
      context.fill();

      context.beginPath();
      context.arc(CENTER, CENTER, (world.islandRadius - 3.5) * scale, 0, Math.PI * 2);
      context.fillStyle = world.palette.ground;
      context.fill();

      context.beginPath();
      for (let index = 0; index <= 60; index += 1) {
        const point = world.pathPointAt(index / 60);
        const screen = toScreen(point.x, point.z);
        if (index === 0) context.moveTo(screen.x, screen.y);
        else context.lineTo(screen.x, screen.y);
      }
      context.strokeStyle = world.palette.sand;
      context.lineWidth = 2.6;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.stroke();

      const { nodes: currentNodes, selected: currentSelected } = dataRef.current;
      currentNodes.forEach((node, index) => {
        const pad = world.pads[index];
        if (!pad) return;
        const screen = toScreen(pad.x, pad.z);
        context.beginPath();
        context.arc(screen.x, screen.y, index === currentSelected ? 4.4 : 3, 0, Math.PI * 2);
        context.fillStyle = padColor(node, world);
        context.fill();
        if (index === currentSelected) {
          context.strokeStyle = "#FFF3CF";
          context.lineWidth = 1.6;
          context.stroke();
        }
      });

      const player = playerRef.current;
      const screen = toScreen(player.x, player.z);
      const directionX = Math.sin(player.heading);
      const directionY = Math.cos(player.heading);
      context.save();
      context.translate(screen.x, screen.y);
      context.beginPath();
      context.moveTo(directionX * 6.5, directionY * 6.5);
      context.lineTo(-directionY * 3.4 - directionX * 2.4, directionX * 3.4 - directionY * 2.4);
      context.lineTo(directionY * 3.4 - directionX * 2.4, -directionX * 3.4 - directionY * 2.4);
      context.closePath();
      context.fillStyle = "#FFF3CF";
      context.fill();
      context.restore();

      if (running) frame = requestAnimationFrame(draw);
    };

    draw();

    const onVisibility = () => {
      running = !document.hidden;
      cancelAnimationFrame(frame);
      if (running) frame = requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [world, playerRef]);

  return <canvas ref={canvasRef} className="map-minimap" width={SIZE} height={SIZE} aria-hidden="true" />;
}
