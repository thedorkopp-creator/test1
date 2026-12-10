import "maplibre-gl/dist/maplibre-gl.css";

import { Box, Minus, Plus } from "lucide-react";
import { AttributionControl, Map as MapLibreMap, Marker, setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { HAZARDS, wmsTileUrl, type LayerState, type SelectedPlace } from "@/lib/hazards";
import { cn } from "@/lib/utils";

const BASE_STYLE = ["https:/", "tiles" + ".openfreemap.org", "styles", "positron"].join("/");

const AERIAL_TILES = [
  "https:/",
  "server" + ".arcgisonline.com",
  "ArcGIS",
  "rest",
  "services",
  "World_Imagery",
  "MapServer",
  "tile",
  "{z}",
  "{y}",
  "{x}",
].join("/");

const OSLO: [number, number] = [10.7522, 59.9139];
const AERIAL_LAYER = "flyfoto";
const BUILDINGS_LAYER = "bygninger-3d";
const BUILDING_COLOR = "#dfe5e3";

type Basemap = "kart" | "flyfoto";

interface HazardMapProps {
  layers: LayerState;
  selected: SelectedPlace | null;
}

function MapButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...(pressed === undefined ? {} : { "aria-pressed": pressed })}
      onClick={onClick}
      className={cn(
        "flex size-11 items-center justify-center border-b border-border transition-colors last:border-b-0 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50",
        pressed
          ? "bg-primary text-primary-foreground"
          : "bg-card text-foreground hover:bg-secondary",
      )}
    >
      {children}
    </button>
  );
}

export default function HazardMap({ layers, selected }: HazardMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const [ready, setReady] = useState(false);
  const [basemap, setBasemap] = useState<Basemap>("kart");
  const [tilted, setTilted] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setWorkerUrl(workerUrl);
    const map = new MapLibreMap({
      container,
      style: BASE_STYLE,
      center: OSLO,
      zoom: 12,
      maxPitch: 70,
      attributionControl: false,
    });

    map.addControl(new AttributionControl({ compact: false }), "bottom-left");
    mapRef.current = map;

    map.on("load", () => {
      if (map.getSource("openmaptiles")) {
        map.addLayer({
          id: BUILDINGS_LAYER,
          type: "fill-extrusion",
          source: "openmaptiles",
          "source-layer": "building",
          minzoom: 14,
          layout: { visibility: "none" },
          paint: {
            "fill-extrusion-color": BUILDING_COLOR,
            "fill-extrusion-height": ["coalesce", ["get", "render_height"], 6],
            "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
            "fill-extrusion-opacity": 0.9,
          },
        });
      }

      map.addSource(AERIAL_LAYER, {
        type: "raster",
        tiles: [AERIAL_TILES],
        tileSize: 256,
        maxzoom: 19,
        attribution: "Flyfoto © Esri, Maxar",
      });
      map.addLayer({
        id: AERIAL_LAYER,
        type: "raster",
        source: AERIAL_LAYER,
        layout: { visibility: "none" },
      });

      for (const hazard of HAZARDS) {
        map.addSource(hazard.id, {
          type: "raster",
          tiles: [wmsTileUrl(hazard)],
          tileSize: 256,
        });
        map.addLayer({
          id: hazard.id,
          type: "raster",
          source: hazard.id,
          layout: { visibility: "none" },
          paint: { "raster-opacity": 0.65 },
        });
      }
      setReady(true);
    });

    return () => {
      markerRef.current = null;
      mapRef.current = null;
      setReady(false);
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    for (const hazard of HAZARDS) {
      map.setLayoutProperty(hazard.id, "visibility", layers[hazard.id] ? "visible" : "none");
    }
  }, [layers, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const isAerial = basemap === "flyfoto";
    map.setLayoutProperty(AERIAL_LAYER, "visibility", isAerial ? "visible" : "none");

    // Øker synligheten på flom, kvikkleire og radon når flyfoto er på
    const opacity = isAerial ? 0.9 : 0.65;
    for (const hazard of HAZARDS) {
      map.setPaintProperty(hazard.id, "raster-opacity", opacity);
    }
  }, [basemap, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (map.getLayer(BUILDINGS_LAYER)) {
      map.setLayoutProperty(BUILDINGS_LAYER, "visibility", tilted ? "visible" : "none");
    }
    map.easeTo({ pitch: tilted ? 60 : 0, duration: 400 });
  }, [tilted, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !selected) return;

    map.flyTo({ center: [selected.lon, selected.lat], zoom: 16, duration: 900 });

    if (!markerRef.current) {
      markerRef.current = new Marker({ color: "#0f4c3a" })
        .setLngLat([selected.lon, selected.lat])
        .addTo(map);
    } else {
      markerRef.current.setLngLat([selected.lon, selected.lat]);
    }
  }, [selected, ready]);

  return (
    <div className="relative size-full">
      <div ref={containerRef} className="size-full" />

      {/* Kart / Flyfoto veksler */}
      <div className="absolute right-3 top-20 z-10 inline-flex overflow-hidden rounded-lg border border-border bg-card shadow-md lg:top-5">
        <button
          type="button"
          onClick={() => setBasemap("kart")}
          className={cn(
            "px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm",
            basemap === "kart"
              ? "bg-primary text-primary-foreground"
              : "text-foreground hover:bg-secondary",
          )}
        >
          Kart
        </button>
        <button
          type="button"
          onClick={() => setBasemap("flyfoto")}
          className={cn(
            "px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm",
            basemap === "flyfoto"
              ? "bg-primary text-primary-foreground"
              : "text-foreground hover:bg-secondary",
          )}
        >
          Flyfoto
        </button>
      </div>

      {/* Zoom og 3D-knapper */}
      <div className="absolute bottom-24 right-3 z-10 overflow-hidden rounded-lg border border-border bg-card shadow-md lg:bottom-6">
        <MapButton label="Zoom inn" onClick={() => mapRef.current?.zoomIn()}>
          <Plus className="size-5" />
        </MapButton>
        <MapButton label="Zoom ut" onClick={() => mapRef.current?.zoomOut()}>
          <Minus className="size-5" />
        </MapButton>
        <MapButton
          label="3D-visning"
          pressed={tilted}
          onClick={() => setTilted((current) => !current)}
        >
          <Box className="size-5" />
        </MapButton>
      </div>
    </div>
  );
}
