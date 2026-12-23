"use client";

import { useRef, type PointerEvent as ReactPointerEvent } from "react";

type MapControlsProps = {
  onRecenter: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onJoystick: (x: number, y: number) => void;
  helpOpen: boolean;
  onToggleHelp: () => void;
};

export function MapControls({
  onRecenter,
  onZoomIn,
  onZoomOut,
  onJoystick,
  helpOpen,
  onToggleHelp,
}: MapControlsProps) {
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const activePointer = useRef<number | null>(null);

  const updateJoystick = (event: ReactPointerEvent<HTMLDivElement>) => {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const radius = rect.width / 2;
    let dx = event.clientX - (rect.left + radius);
    let dy = event.clientY - (rect.top + radius);
    const length = Math.hypot(dx, dy);
    if (length > radius) {
      dx = (dx / length) * radius;
      dy = (dy / length) * radius;
    }
    if (knobRef.current) {
      knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    onJoystick(dx / radius, -dy / radius);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    activePointer.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateJoystick(event);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointer.current !== event.pointerId) return;
    updateJoystick(event);
  };

  const release = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointer.current !== event.pointerId) return;
    activePointer.current = null;
    if (knobRef.current) knobRef.current.style.transform = "";
    onJoystick(0, 0);
  };

  return (
    <div className="map-controls">
      <div className="map-camera-buttons" role="group" aria-label="Caméra">
        <button type="button" onClick={onRecenter} aria-label="Recentrer la caméra sur le pion" title="Recentrer">
          ↺
        </button>
        <button type="button" onClick={onZoomIn} aria-label="Zoomer" title="Zoomer">
          +
        </button>
        <button type="button" onClick={onZoomOut} aria-label="Dézoomer" title="Dézoomer">
          −
        </button>
      </div>

      <p className="map-hint" aria-hidden="true">
        ZQSD ou joystick marcher · glisser tourner · molette zoom
      </p>

      <div
        className="map-joystick"
        ref={baseRef}
        role="presentation"
        aria-label="Joystick pour diriger le personnage"
        title="Joystick pour marcher"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
      >
        <div className="map-joystick-knob" ref={knobRef} />
      </div>

      <button
        type="button"
        className="map-help-toggle"
        aria-expanded={helpOpen}
        aria-controls="map-help"
        aria-label="Aide et commandes"
        onClick={onToggleHelp}
      >
        ?
      </button>

      {helpOpen ? (
        <div className="map-help" id="map-help" role="region" aria-label="Aide et commandes">
          <h3>Commandes</h3>
          <dl>
            <dt>ZQSD / WASD / flèches</dt>
            <dd>Marcher</dd>
            <dt>Maj</dt>
            <dd>Courir</dd>
            <dt>Joystick</dt>
            <dd>Marcher : glisser la molette avec la souris ou le doigt.</dd>
            <dt>Glisser la carte</dt>
            <dd>Tourner la caméra</dd>
            <dt>Molette de la souris</dt>
            <dd>Zoomer</dd>
            <dt>Clic sur une dalle</dt>
            <dd>Aller à la leçon</dd>
            <dt>Entrée / Espace</dt>
            <dd>Choisir la dalle la plus proche</dd>
            <dt>R</dt>
            <dd>Recentrer la caméra</dd>
            <dt>Tactile</dt>
            <dd>Glisser pour tourner, pincer pour zoomer, toucher une dalle.</dd>
          </dl>
        </div>
      ) : null}
    </div>
  );
}
