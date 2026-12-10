import { ClientOnly } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { toast } from "sonner";

import { AddressSearch } from "@/components/grunnsjekk/address-search";
import { BrandMark } from "@/components/grunnsjekk/brand-mark";
import { HazardCard } from "@/components/grunnsjekk/hazard-card";
import { HAZARDS, type HazardId, type LayerState, type SelectedPlace } from "@/lib/hazards";

const HazardMap = lazy(() => import("@/components/grunnsjekk/hazard-map"));

function MapFallback() {
  return (
    <div className="flex size-full items-center justify-center bg-secondary text-sm text-muted-foreground">
      Laster kart…
    </div>
  );
}

const SHORT_LABELS: Record<HazardId, string> = {
  kvikkleire: "Kvikkleire",
  flom: "Flom",
  radon: "Radon",
};

export function HazardCheck() {
  const [activeHazard, setActiveHazard] = useState<HazardId | null>("kvikkleire");
  const [selected, setSelected] = useState<SelectedPlace | null>(null);
  const [locating, setLocating] = useState(false);

  const layers: LayerState = {
    kvikkleire: activeHazard === "kvikkleire",
    flom: activeHazard === "flom",
    radon: activeHazard === "radon",
  };

  const toggleHazard = (id: HazardId) => {
    setActiveHazard((current) => (current === id ? null : id));
  };

  const locate = () => {
    if (!("geolocation" in navigator)) {
      toast.error("Nettleseren din støtter ikke posisjon.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        setSelected({
          label: "Din posisjon",
          detail: null,
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
      },
      () => {
        setLocating(false);
        toast.error("Vi fikk ikke hentet posisjonen din. Sjekk at stedstjenester er slått på.");
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const currentHazardInfo = HAZARDS.find((h) => h.id === activeHazard);

  return (
    <div className="relative flex min-h-dvh flex-col bg-background lg:grid lg:h-dvh lg:grid-cols-[minmax(400px,480px)_minmax(0,1fr)] lg:overflow-hidden">
      <div className="contents lg:block lg:h-dvh lg:overflow-y-auto lg:border-r lg:border-border">
        <header className="order-1 flex h-14 shrink-0 items-center gap-2.5 px-4 lg:h-auto lg:px-8 lg:pt-8">
          <BrandMark className="size-8" />
          <span className="font-display text-xl font-semibold tracking-tight">Stedssjekk</span>
        </header>

        <div className="order-2 px-4 pt-2 pb-4 lg:px-8 lg:pt-8 lg:pb-0">
          <h1 className="font-display text-2xl font-semibold leading-[1.15] tracking-tight text-balance lg:text-4xl">
            Sjekk en adresse i Norge
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground lg:mt-2.5 lg:text-base">
            Velg en kategori på kartet og søk opp en adresse eller et område for å se offentlige
            kartlag.
          </p>
        </div>

        {/* På PC ligger søkefeltet her i venstre kolonne; på mobil skjules dette og vises flytende inni kartet */}
        <div className="hidden lg:block lg:px-8 lg:pt-6">
          <AddressSearch
            locating={locating}
            onLocate={locate}
            onSelect={(hit) =>
              setSelected({ label: hit.label, detail: hit.detail, lat: hit.lat, lon: hit.lon })
            }
          />
        </div>

        <main className="order-4 space-y-4 px-4 pb-6 pt-5 lg:px-8">
          {selected && (
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg border border-primary bg-card p-4 shadow-card">
              <MapPin className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Valgt adresse
                </p>
                <p className="truncate font-medium">{selected.label}</p>
                {selected.detail && (
                  <p className="truncate text-sm text-muted-foreground">{selected.detail}</p>
                )}
              </div>
            </div>
          )}

          {currentHazardInfo ? (
            <HazardCard hazard={currentHazardInfo} />
          ) : (
            <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
              Trykk på en av kategoriene på kartet for å se soner og forklaring.
            </p>
          )}
        </main>

        <footer className="order-5 px-4 pb-8 lg:px-8">
          <div className="rounded-lg border border-border bg-secondary p-4 text-xs leading-relaxed text-muted-foreground">
            <p>
              <span className="font-semibold text-foreground">Kilder:</span> Adressesøk fra
              Kartverket. Kvikkleire og flom fra NVE. Radon fra NGU. Kartgrunnlag fra OpenStreetMap
              via OpenFreeMap, flyfoto fra Esri.
            </p>
            <p className="mt-2">
              <span className="font-semibold text-foreground">Viktig:</span> Kartene er veiledende
              oversiktskart og viser ikke forholdene for den enkelte eiendom. De erstatter ikke
              tilstandsrapport, radonmåling eller faglig vurdering av grunnforholdene. Stedssjekk
              tar ikke ansvar for beslutninger som tas på bakgrunn av kartene.
            </p>
          </div>
        </footer>
      </div>

      <section
        aria-label="Kart"
        className="relative order-3 h-[500px] shrink-0 lg:order-none lg:h-dvh"
      >
        {/* Flytende søkefelt øverst inni kartet – kun på mobil */}
        <div className="absolute inset-x-3 top-3 z-20 lg:hidden">
          <AddressSearch
            locating={locating}
            onLocate={locate}
            onSelect={(hit) =>
              setSelected({ label: hit.label, detail: hit.detail, lat: hit.lat, lon: hit.lon })
            }
          />
        </div>

        {/* Større kategori-knapper nederst på mobil, oppe til venstre på PC */}
        <div className="absolute bottom-10 left-3 right-14 z-20 flex justify-center lg:top-5 lg:bottom-auto lg:left-4 lg:right-auto">
          <div
            role="group"
            aria-label="Velg kartlag"
            className="inline-flex rounded-full border border-border bg-background/95 p-1.5 shadow-lg backdrop-blur lg:p-1"
          >
            {HAZARDS.map((hazard) => {
              const isActive = activeHazard === hazard.id;
              return (
                <button
                  key={hazard.id}
                  type="button"
                  onClick={() => toggleHazard(hazard.id)}
                  className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-colors lg:px-4 lg:py-2 ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-foreground/80 hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {SHORT_LABELS[hazard.id]}
                </button>
              );
            })}
          </div>
        </div>

        <ClientOnly fallback={<MapFallback />}>
          <Suspense fallback={<MapFallback />}>
            <HazardMap layers={layers} selected={selected} />
          </Suspense>
        </ClientOnly>
      </section>
    </div>
  );
}
