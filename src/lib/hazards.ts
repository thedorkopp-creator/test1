export type HazardId = "kvikkleire" | "flom" | "radon";

export type SwatchStyle =
  | "none"
  | "kvikkleire-gra"
  | "kvikkleire-gul"
  | "kvikkleire-rod"
  | "flom-lilla"
  | "radon-gul"
  | "radon-gra"
  | "radon-rosa"
  | "radon-lilla";

export interface LegendItem {
  swatch: SwatchStyle;
  label: string;
  text: string;
}

export interface Hazard {
  id: HazardId;
  title: string;
  source: string;
  summary: string;
  /** WMS endpoint without query string. */
  wmsUrl: string;
  wmsLayer: string;
  legend: LegendItem[];
  buyerAdvice: string;
}

export const HAZARDS: Hazard[] = [
  {
    id: "kvikkleire",
    title: "Kvikkleire",
    source: "NVE",
    summary: "Kartlagte kvikkleiresoner med faregrad",
    wmsUrl: [
      "https:/",
      "kart" + ".nve.no",
      "enterprise",
      "services",
      "SkredKvikkleire2",
      "MapServer",
      "WMSServer",
    ].join("/"),
    wmsLayer: "KvikkleireFaregrad",
    legend: [
      {
        swatch: "none",
        label: "Ingen farge",
        text: "Ingen kartlagt kvikkleiresone i dette området.",
      },
      {
        swatch: "kvikkleire-gra",
        label: "Grå (skravur / prikker)",
        text: "Kartlagt kvikkleiresone vurdert til ingen / ikke klassifisert faregrad for skred (krever fortsatt aktsomhet ved graving).",
      },
      {
        swatch: "kvikkleire-gul",
        label: "Gul eller oransje (skravur / prikker)",
        text: "Lav (gul) eller middels (oransje) faregrad. Skravur viser selve løsneområdet, mens prikker viser tilhørende utløpsområde.",
      },
      {
        swatch: "kvikkleire-rod",
        label: "Rød (skravur / prikker)",
        text: "Høy faregrad – krever ekstra aktsomhet og geoteknisk vurdering ved terrenginngrep.",
      },
    ],
    buyerAdvice:
      "Kvikkleire er leire som kan bli flytende hvis den forstyrres, for eksempel ved graving. Mange boliger står trygt i slike soner, men ligger boligen i en markert sone bør du spørre kommunen om grunnforholdene og regne med krav om geoteknisk vurdering før du graver eller bygger ut. Ikke alle områder er kartlagt, så et umerket område er ingen garanti.",
  },
  {
    id: "flom",
    title: "Flomfare",
    source: "NVE",
    summary: "Aktsomhetsområder for flom langs elver og bekker",
    wmsUrl: [
      "https:/",
      "kart" + ".nve.no",
      "enterprise",
      "services",
      "FlomAktsomhet",
      "MapServer",
      "WMSServer",
    ].join("/"),
    wmsLayer: "Flom_aktsomhetsomrade",
    legend: [
      {
        swatch: "none",
        label: "Ingen farge",
        text: "Utenfor kartlagt aktsomhetsområde for flom.",
      },
      {
        swatch: "flom-lilla",
        label: "Lilla skravert / prikket felt",
        text: "Innenfor aktsomhetsområde for flom (eller tett inntil).",
      },
    ],
    buyerAdvice:
      "Kartet viser hvor det kan være flomfare, men sier ikke hvor ofte eller hvor høyt vannet kan komme. Ligger boligen i eller nær et markert felt, spør selger om tidligere vannskader, se nøye på kjeller og drenering, og sjekk vilkårene hos forsikringsselskapet før du legger inn bud.",
  },
  {
    id: "radon",
    title: "Radon-aktsomhet",
    source: "NGU",
    summary: "Sannsynlighet for høye radonnivåer ut fra berggrunnen",
    wmsUrl: ["https:/", "geo" + ".ngu.no", "mapserver", "RadonWMS2"].join("/"),
    wmsLayer: "Radon_aktsomhet",
    legend: [
      {
        swatch: "radon-gul",
        label: "Lysegult felt",
        text: "Moderat til lav aktsomhet for radon.",
      },
      {
        swatch: "radon-rosa",
        label: "Rosa felt",
        text: "Høy aktsomhet – økt sannsynlighet for høye radonnivåer.",
      },
      {
        swatch: "radon-lilla",
        label: "Lilla felt",
        text: "Særlig høy aktsomhet (ofte alunskifer i grunnen).",
      },
      {
        swatch: "radon-gra",
        label: "Grått felt",
        text: "Usikker aktsomhet (for lite geologisk datagrunnlag til å vurdere sannsynligheten).",
      },
    ],
    buyerAdvice:
      "Radon er en usynlig og luktfri gass fra grunnen som øker risikoen for lungekreft over tid. Kartet viser bare sannsynligheten i området – det eneste som gir svar for en bestemt bolig er en måling. Be selger om måleresultater, eller mål selv i vinterhalvåret. Høye verdier kan som regel løses med radonsug eller bedre ventilasjon.",
  },
];

export function wmsTileUrl(hazard: Hazard): string {
  const params = new URLSearchParams({
    service: "WMS",
    request: "GetMap",
    version: "1.3.0",
    layers: hazard.wmsLayer,
    styles: "",
    format: "image/png",
    transparent: "true",
    crs: "EPSG:3857",
    width: "256",
    height: "256",
  });
  return `${hazard.wmsUrl}?${params.toString()}&bbox={bbox-epsg-3857}`;
}

export type LayerState = Record<HazardId, boolean>;

export interface SelectedPlace {
  label: string;
  detail: string | null;
  lat: number;
  lon: number;
}
