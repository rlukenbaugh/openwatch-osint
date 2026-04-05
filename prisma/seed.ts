import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type SeedSource = {
  key: string;
  name: string;
  kind: "EVENT" | "WEBCAM" | "TOOL" | "LINK";
  category: string;
  coverageRegion: string | null;
  coverageCountry: string | null;
  requiresApiKey: boolean;
  description: string;
  configJson: string;
  enabled?: boolean;
};

const sourceRegistry: SeedSource[] = [
  {
    key: "news",
    name: "Reuters World News RSS",
    kind: "EVENT",
    category: "news",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Global headlines normalized from Reuters world RSS.",
    configJson: JSON.stringify({
      sourceUrl: "https://www.reutersagency.com/en/reutersbest/reuters-world-news/",
      missionLane: "world"
    })
  },
  {
    key: "earthquakes",
    name: "USGS Earthquake Feed",
    kind: "EVENT",
    category: "earthquake",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Worldwide earthquake activity from the USGS all-day GeoJSON feed.",
    configJson: JSON.stringify({
      sourceUrl: "https://earthquake.usgs.gov/earthquakes/feed/",
      missionLane: "hazards"
    })
  },
  {
    key: "weather",
    name: "NOAA / NWS Active Alerts",
    kind: "EVENT",
    category: "weather",
    coverageRegion: "North America",
    coverageCountry: "United States",
    requiresApiKey: false,
    description: "Active public weather alerts from api.weather.gov.",
    configJson: JSON.stringify({
      sourceUrl: "https://www.weather.gov/documentation/services-web-api",
      missionLane: "hazards"
    })
  },
  {
    key: "aviation",
    name: "OpenSky States Feed",
    kind: "EVENT",
    category: "aviation",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Public aircraft state snapshots normalized from OpenSky.",
    configJson: JSON.stringify({
      sourceUrl: "https://opensky-network.org/",
      missionLane: "air"
    })
  },
  {
    key: "cyber",
    name: "CISA KEV Catalog",
    kind: "EVENT",
    category: "cyber",
    coverageRegion: "North America",
    coverageCountry: "United States",
    requiresApiKey: false,
    description: "Known exploited vulnerabilities catalog from CISA.",
    configJson: JSON.stringify({
      sourceUrl: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
      missionLane: "intel"
    })
  },
  {
    key: "market",
    name: "Stooq Market Snapshot",
    kind: "EVENT",
    category: "market",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Cross-market snapshot feed for broad market context.",
    configJson: JSON.stringify({
      sourceUrl: "https://stooq.com/",
      missionLane: "economics"
    })
  },
  {
    key: "reliefweb",
    name: "ReliefWeb Reports",
    kind: "EVENT",
    category: "news",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: true,
    enabled: false,
    description: "Humanitarian and crisis reporting from ReliefWeb. Requires an approved RELIEFWEB_APPNAME.",
    configJson: JSON.stringify({
      sourceUrl: "https://api.reliefweb.int/v2/reports",
      missionLane: "humanitarian"
    })
  },
  {
    key: "wildfires",
    name: "NASA EONET Wildfires",
    kind: "EVENT",
    category: "weather",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Open wildfire events from NASA EONET.",
    configJson: JSON.stringify({
      sourceUrl: "https://eonet.gsfc.nasa.gov/api/v3/events",
      missionLane: "hazards"
    })
  },
  {
    key: "CURATED",
    name: "Curated Worldwide Webcam Registry",
    kind: "WEBCAM",
    category: "webcam",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Small curated fallback set of public webcams across multiple regions.",
    configJson: JSON.stringify({
      missionLane: "visual-verify"
    })
  },
  {
    key: "WSDOT",
    name: "Washington State DOT Cameras",
    kind: "WEBCAM",
    category: "webcam",
    coverageRegion: "North America",
    coverageCountry: "United States",
    requiresApiKey: false,
    description: "Washington State Department of Transportation traffic cameras.",
    configJson: JSON.stringify({
      missionLane: "visual-verify"
    })
  },
  {
    key: "CALTRANS_CCTV",
    name: "Caltrans CCTV",
    kind: "WEBCAM",
    category: "webcam",
    coverageRegion: "North America",
    coverageCountry: "United States",
    requiresApiKey: false,
    description: "California DOT CCTV traffic cameras.",
    configJson: JSON.stringify({
      missionLane: "visual-verify"
    })
  },
  {
    key: "ONTARIO_511",
    name: "Ontario 511 Cameras",
    kind: "WEBCAM",
    category: "webcam",
    coverageRegion: "North America",
    coverageCountry: "Canada",
    requiresApiKey: false,
    description: "Ontario 511 traffic camera feed.",
    configJson: JSON.stringify({
      missionLane: "visual-verify"
    })
  },
  {
    key: "NZTA_TRAFFIC",
    name: "NZTA Traffic Cameras",
    kind: "WEBCAM",
    category: "webcam",
    coverageRegion: "Oceania",
    coverageCountry: "New Zealand",
    requiresApiKey: false,
    description: "New Zealand Transport Agency traffic cameras.",
    configJson: JSON.stringify({
      missionLane: "visual-verify"
    })
  },
  {
    key: "DIGITRAFFIC_FI",
    name: "Finland Digitraffic Weathercams",
    kind: "WEBCAM",
    category: "webcam",
    coverageRegion: "Europe",
    coverageCountry: "Finland",
    requiresApiKey: false,
    description: "Finnish public weather and traffic camera presets.",
    configJson: JSON.stringify({
      missionLane: "visual-verify"
    })
  },
  {
    key: "VANCOUVER_OPENDATA",
    name: "Vancouver Open Data Webcams",
    kind: "WEBCAM",
    category: "webcam",
    coverageRegion: "North America",
    coverageCountry: "Canada",
    requiresApiKey: false,
    description: "Public Vancouver webcam links from city open data.",
    configJson: JSON.stringify({
      missionLane: "visual-verify"
    })
  },
  {
    key: "OHGO",
    name: "OHGO Traffic Cameras",
    kind: "WEBCAM",
    category: "webcam",
    coverageRegion: "North America",
    coverageCountry: "United States",
    requiresApiKey: true,
    description: "Ohio traffic cameras via the OHGO provider.",
    configJson: JSON.stringify({
      missionLane: "visual-verify"
    })
  },
  {
    key: "FAA_WEATHERCAMS",
    name: "FAA WeatherCams",
    kind: "WEBCAM",
    category: "webcam",
    coverageRegion: "North America",
    coverageCountry: "United States",
    requiresApiKey: true,
    description: "FAA weather camera locations and images.",
    configJson: JSON.stringify({
      missionLane: "visual-verify"
    })
  },
  {
    key: "QGIS",
    name: "QGIS Desktop",
    kind: "TOOL",
    category: "geospatial",
    coverageRegion: "Local",
    coverageCountry: null,
    requiresApiKey: false,
    description: "GIS mapping and layer analysis workspace.",
    configJson: JSON.stringify({
      command: "C:\\Program Files\\QGIS 3.34.0\\bin\\qgis-bin.exe",
      args: [],
      launchGroup: "desktop",
      missionLane: "geo"
    })
  },
  {
    key: "SDRSHARP",
    name: "SDRSharp",
    kind: "TOOL",
    category: "signals",
    coverageRegion: "Local",
    coverageCountry: null,
    requiresApiKey: false,
    description: "RF monitoring and spectrum analysis workspace.",
    configJson: JSON.stringify({
      command: "C:\\SDRSharp\\SDRSharp.exe",
      args: [],
      launchGroup: "desktop",
      missionLane: "signals"
    })
  },
  {
    key: "VIRTUAL_RADAR",
    name: "Virtual Radar Server",
    kind: "TOOL",
    category: "aviation",
    coverageRegion: "Local",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Aircraft tracking workspace for ADS-B collection.",
    configJson: JSON.stringify({
      command: "C:\\Program Files\\VirtualRadar\\VirtualRadar.exe",
      args: [],
      launchGroup: "desktop",
      missionLane: "air"
    })
  },
  {
    key: "GOOGLE_EARTH",
    name: "Google Earth Pro",
    kind: "TOOL",
    category: "geospatial",
    coverageRegion: "Local",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Historical imagery and rapid visual confirmation.",
    configJson: JSON.stringify({
      command: "C:\\Program Files\\Google\\Google Earth Pro\\client\\googleearth.exe",
      args: [],
      launchGroup: "desktop",
      missionLane: "geo"
    })
  },
  {
    key: "MARINETRAFFIC",
    name: "MarineTraffic",
    kind: "LINK",
    category: "maritime",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Browser-based vessel tracking.",
    configJson: JSON.stringify({
      launchUrl: "https://www.marinetraffic.com/",
      launchGroup: "browser",
      missionLane: "maritime"
    })
  },
  {
    key: "VESSELFINDER",
    name: "VesselFinder",
    kind: "LINK",
    category: "maritime",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Browser-based ship search and route tracking.",
    configJson: JSON.stringify({
      launchUrl: "https://www.vesselfinder.com/",
      launchGroup: "browser",
      missionLane: "maritime"
    })
  },
  {
    key: "ADSB_EXCHANGE",
    name: "ADSBexchange Globe",
    kind: "LINK",
    category: "aviation",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Browser-based global aircraft map.",
    configJson: JSON.stringify({
      launchUrl: "https://globe.adsbexchange.com/",
      launchGroup: "browser",
      missionLane: "air"
    })
  },
  {
    key: "MALTEGO",
    name: "Maltego",
    kind: "TOOL",
    category: "intel",
    coverageRegion: "Local",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Link analysis and relationship mapping workspace.",
    configJson: JSON.stringify({
      command: "C:\\Program Files\\Maltego\\Maltego.exe",
      args: [],
      launchGroup: "desktop",
      missionLane: "intel"
    })
  },
  {
    key: "SENTINEL_HUB",
    name: "Sentinel Hub EO Browser",
    kind: "LINK",
    category: "geospatial",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Satellite imagery browser for geospatial validation.",
    configJson: JSON.stringify({
      launchUrl: "https://apps.sentinel-hub.com/eo-browser/",
      launchGroup: "browser",
      missionLane: "geo"
    })
  },
  {
    key: "NASA_FIRMS",
    name: "NASA FIRMS Fire Map",
    kind: "LINK",
    category: "hazards",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Near-real-time wildfire and thermal anomaly map.",
    configJson: JSON.stringify({
      launchUrl: "https://firms.modaps.eosdis.nasa.gov/map/",
      launchGroup: "browser",
      missionLane: "hazards"
    })
  },
  {
    key: "ZOOM_EARTH",
    name: "Zoom Earth",
    kind: "LINK",
    category: "weather",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Live weather and satellite imagery browser.",
    configJson: JSON.stringify({
      launchUrl: "https://zoom.earth/",
      launchGroup: "browser",
      missionLane: "hazards"
    })
  },
  {
    key: "RELIEFWEB",
    name: "ReliefWeb Updates",
    kind: "LINK",
    category: "humanitarian",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Humanitarian response and crisis update feed.",
    configJson: JSON.stringify({
      launchUrl: "https://reliefweb.int/updates",
      launchGroup: "browser",
      missionLane: "humanitarian"
    })
  },
  {
    key: "SHODAN",
    name: "Shodan",
    kind: "LINK",
    category: "cyber",
    coverageRegion: "Global",
    coverageCountry: null,
    requiresApiKey: false,
    description: "Internet-exposed services search for cyber pivoting.",
    configJson: JSON.stringify({
      launchUrl: "https://www.shodan.io/",
      launchGroup: "browser",
      missionLane: "cyber"
    })
  },
  {
    key: "CISA_ADVISORIES",
    name: "CISA Cybersecurity Advisories",
    kind: "LINK",
    category: "cyber",
    coverageRegion: "North America",
    coverageCountry: "United States",
    requiresApiKey: false,
    description: "Public CISA cyber advisory bulletin page.",
    configJson: JSON.stringify({
      launchUrl: "https://www.cisa.gov/news-events/cybersecurity-advisories",
      launchGroup: "browser",
      missionLane: "cyber"
    })
  }
] as const;

const providerPresets = [
  {
    name: "Global Baseline",
    description: "Default mix of global event sources plus the curated webcam registry.",
    sourceKeys: ["news", "reliefweb", "earthquakes", "weather", "wildfires", "aviation", "cyber", "market", "CURATED"],
    panelLayout: [
      { id: "mission", title: "Mission Snapshot", subtitle: "Current deck and active sources", type: "mission" },
      { id: "launchpad", title: "Tool Launcher", subtitle: "Desktop tools and browser pivots", type: "launchpad" },
      { id: "events", title: "Recent Event Feed", subtitle: "Latest global activity", type: "eventFeed" },
      { id: "sources", title: "Mission Sources", subtitle: "Enabled providers for this deck", type: "sources" }
    ]
  },
  {
    name: "Transport And Cameras",
    description: "Transport-oriented deck with air, maritime, and visual verification tools.",
    sourceKeys: [
      "aviation",
      "market",
      "news",
      "reliefweb",
      "CURATED",
      "WSDOT",
      "CALTRANS_CCTV",
      "ONTARIO_511",
      "NZTA_TRAFFIC",
      "DIGITRAFFIC_FI",
      "VANCOUVER_OPENDATA",
      "OHGO",
      "FAA_WEATHERCAMS",
      "VIRTUAL_RADAR",
      "MARINETRAFFIC",
      "VESSELFINDER",
      "ADSB_EXCHANGE"
    ],
    panelLayout: [
      { id: "mission", title: "Air and Maritime Mission", subtitle: "Flight, ship, and logistics watch", type: "mission" },
      { id: "launchpad", title: "Launch Deck", subtitle: "Virtual Radar and browser tracking targets", type: "launchpad" },
      { id: "events", title: "Movement Indicators", subtitle: "Recent aviation, market, and news signals", type: "eventFeed", config: { categories: ["aviation", "market", "news"] } },
      { id: "sources", title: "Verification Sources", subtitle: "Cameras and transport coverage", type: "sources" }
    ]
  },
  {
    name: "Hazards And Alerts",
    description: "Natural hazard and public alert providers for rapid watchboarding.",
    sourceKeys: ["earthquakes", "weather", "wildfires", "news", "QGIS", "GOOGLE_EARTH", "SDRSHARP"],
    panelLayout: [
      { id: "mission", title: "Geo and Signals Mission", subtitle: "Map, imagery, and RF support tools", type: "mission" },
      { id: "launchpad", title: "Geo and RF Tools", subtitle: "QGIS, Earth, and SDR stack", type: "launchpad" },
      { id: "events", title: "Hazards and Geography", subtitle: "Weather, seismic, and global reporting", type: "eventFeed", config: { categories: ["weather", "earthquake", "news"] } },
      { id: "sources", title: "Mission Sources", subtitle: "Providers supporting this deck", type: "sources" }
    ]
  },
  {
    name: "Cyber Recon",
    description: "Cyber-focused workspace with advisories, relationship mapping, and internet exposure pivots.",
    sourceKeys: ["cyber", "news", "reliefweb", "market", "MALTEGO", "SHODAN", "CISA_ADVISORIES"],
    panelLayout: [
      { id: "mission", title: "Cyber Recon Mission", subtitle: "Threat intel, advisories, and pivot tools", type: "mission" },
      { id: "launchpad", title: "Cyber Tool Stack", subtitle: "Launch Maltego and browser pivots", type: "launchpad" },
      { id: "events", title: "Cyber Event Feed", subtitle: "Cyber and headline monitoring for current activity", type: "eventFeed", config: { categories: ["cyber", "news"] } },
      { id: "sources", title: "Mission Sources", subtitle: "Current cyber-facing sources and pivots", type: "sources" }
    ]
  },
  {
    name: "Wildfire And Weather",
    description: "Hazards workspace centered on weather, wildfire, and imagery verification.",
    sourceKeys: ["weather", "wildfires", "earthquakes", "news", "QGIS", "GOOGLE_EARTH", "SENTINEL_HUB", "NASA_FIRMS", "ZOOM_EARTH"],
    panelLayout: [
      { id: "mission", title: "Hazards Mission", subtitle: "Weather, fire, and imagery validation deck", type: "mission" },
      { id: "launchpad", title: "Hazards Launchers", subtitle: "Maps, imagery, and fire-monitoring tools", type: "launchpad" },
      { id: "events", title: "Hazard Event Feed", subtitle: "Weather, seismic, and breaking updates", type: "eventFeed", config: { categories: ["weather", "earthquake", "news"] } },
      { id: "sources", title: "Mission Sources", subtitle: "Hazard-monitoring links and sources", type: "sources" }
    ]
  },
  {
    name: "Crisis Monitor",
    description: "Broad crisis deck combining humanitarian, imagery, air, and headline pivots.",
    sourceKeys: ["news", "reliefweb", "weather", "wildfires", "aviation", "market", "RELIEFWEB", "SENTINEL_HUB", "ADSB_EXCHANGE", "CURATED"],
    panelLayout: [
      { id: "mission", title: "Crisis Monitor Mission", subtitle: "Rapid global watchboard for breaking events", type: "mission" },
      { id: "launchpad", title: "Crisis Pivots", subtitle: "Humanitarian, imagery, and aircraft tools", type: "launchpad" },
      { id: "events", title: "Crisis Event Feed", subtitle: "Breaking events and movement indicators", type: "eventFeed", config: { categories: ["news", "weather", "aviation", "market"] } },
      { id: "sources", title: "Mission Sources", subtitle: "Operational pivots for global crises", type: "sources" }
    ]
  }
] as const;

type WidgetType =
  | "news"
  | "earthquakes"
  | "weather"
  | "aviation"
  | "cyber"
  | "market"
  | "map"
  | "webcams"
  | "keywordAlert"
  | "aiSummary";

const createWidget = (
  id: string,
  type: WidgetType,
  title: string,
  sourceLabel: string,
  x: number,
  y: number,
  w: number,
  h: number
) => ({
  layout: { i: id, x, y, w, h, minW: 2, minH: 2 },
  widget: {
    id,
    type,
    title,
    sourceLabel,
    refreshIntervalSec: 300,
    collapsed: false,
    filters: {}
  }
});

const presets = [
  {
    name: "Global Command Center",
    description: "Broad monitoring across major public intelligence feeds.",
    widgets: [
      createWidget("map-1", "map", "Global Activity Map", "Unified Feed", 0, 0, 8, 8),
      createWidget("news-1", "news", "Breaking News", "Global RSS", 8, 0, 4, 4),
      createWidget("earth-1", "earthquakes", "Earthquake Feed", "USGS", 8, 4, 4, 4),
      createWidget("ai-1", "aiSummary", "AI Analyst Snapshot", "Local RAG", 0, 8, 12, 4)
    ]
  },
  {
    name: "Conflict Monitor",
    description: "Conflict-centric deck combining news, aviation, and cyber advisories.",
    widgets: [
      createWidget("map-2", "map", "Conflict Hotspots", "Unified Feed", 0, 0, 7, 8),
      createWidget("news-2", "news", "Conflict News Stream", "Global RSS", 7, 0, 5, 4),
      createWidget("avi-1", "aviation", "Aviation Summary", "OpenSky Demo", 7, 4, 5, 4),
      createWidget("cyber-1", "cyber", "Cyber Advisories", "CISA", 0, 8, 6, 4),
      createWidget("keyword-1", "keywordAlert", "Keyword Triggers", "Rules Engine", 6, 8, 6, 4)
    ]
  },
  {
    name: "Weather and Hazards",
    description: "Natural hazards watchboard for weather warnings and seismic activity.",
    widgets: [
      createWidget("map-3", "map", "Hazard Map", "Unified Feed", 0, 0, 8, 8),
      createWidget("weather-1", "weather", "Weather Alerts", "NWS", 8, 0, 4, 4),
      createWidget("earth-2", "earthquakes", "Seismic Activity", "USGS", 8, 4, 4, 4),
      createWidget("news-3", "news", "Weather Coverage", "Global RSS", 0, 8, 12, 4)
    ]
  },
  {
    name: "Markets and Supply Chain",
    description: "Tracks market context and transport indicators.",
    widgets: [
      createWidget("market-1", "market", "Market Snapshot", "Stooq + Demo", 0, 0, 4, 4),
      createWidget("avi-2", "aviation", "Flight Tracker Summary", "OpenSky Demo", 4, 0, 4, 4),
      createWidget("news-4", "news", "Logistics Headlines", "Global RSS", 8, 0, 4, 4),
      createWidget("map-4", "map", "Transport and Market Impacts", "Unified Feed", 0, 4, 12, 8)
    ]
  },
  {
    name: "Cyber Watch",
    description: "Cyber-focused operational overview with related global events.",
    widgets: [
      createWidget("cyber-2", "cyber", "Security Advisories", "CISA", 0, 0, 6, 4),
      createWidget("news-5", "news", "Cyber News", "Global RSS", 6, 0, 6, 4),
      createWidget("map-5", "map", "Cyber Event Geo View", "Unified Feed", 0, 4, 8, 8),
      createWidget("keyword-2", "keywordAlert", "Ransomware Keywords", "Rules Engine", 8, 4, 4, 4),
      createWidget("ai-2", "aiSummary", "Threat Summary", "Local RAG", 8, 8, 4, 4)
    ]
  }
];

async function main() {
  await prisma.alertNotification.deleteMany();
  await prisma.alertRule.deleteMany();
  await prisma.dashboard.deleteMany();
  await prisma.providerRun.deleteMany();

  for (const preset of presets) {
    const layout = preset.widgets.map((w) => w.layout);
    const widgets = preset.widgets.map((w) => w.widget);

    await prisma.dashboard.create({
      data: {
        name: preset.name,
        description: preset.description,
        isPreset: true,
        layoutJson: JSON.stringify(layout),
        widgetsJson: JSON.stringify(widgets)
      }
    });
  }

  await prisma.alertRule.createMany({
    data: [
      {
        name: "High Severity Hazards",
        category: "weather",
        minSeverity: 4,
        enabled: true
      },
      {
        name: "Middle East Conflict Keywords",
        keyword: "missile",
        category: "news",
        enabled: true
      },
      {
        name: "US Cyber Advisories",
        category: "cyber",
        country: "United States",
        minSeverity: 3,
        enabled: true
      }
    ]
  });

  await prisma.appSetting.upsert({
    where: { key: "defaultDashboardName" },
    update: { value: "Global Command Center" },
    create: { key: "defaultDashboardName", value: "Global Command Center" }
  });

  await prisma.appSetting.upsert({
    where: { key: "defaultWorkspacePresetName" },
    update: { value: "Global Baseline" },
    create: { key: "defaultWorkspacePresetName", value: "Global Baseline" }
  });

  for (const source of sourceRegistry) {
    await prisma.providerSource.upsert({
      where: { key: source.key },
      update: {
        name: source.name,
        kind: source.kind,
        category: source.category,
        enabled: source.enabled ?? true,
        isDefault: true,
        coverageRegion: source.coverageRegion,
        coverageCountry: source.coverageCountry,
        requiresApiKey: source.requiresApiKey,
        description: source.description,
        configJson: source.configJson
      },
      create: {
        key: source.key,
        name: source.name,
        kind: source.kind,
        category: source.category,
        enabled: source.enabled ?? true,
        isDefault: true,
        coverageRegion: source.coverageRegion,
        coverageCountry: source.coverageCountry,
        requiresApiKey: source.requiresApiKey,
        description: source.description,
        configJson: source.configJson
      }
    });
  }

  for (const preset of providerPresets) {
    await prisma.providerPreset.upsert({
      where: { name: preset.name },
      update: {
        description: preset.description,
        sourceKeysJson: JSON.stringify(preset.sourceKeys),
        panelLayoutJson: JSON.stringify(preset.panelLayout),
        isSystem: true
      },
      create: {
        name: preset.name,
        description: preset.description,
        sourceKeysJson: JSON.stringify(preset.sourceKeys),
        panelLayoutJson: JSON.stringify(preset.panelLayout),
        isSystem: true
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("Seed failed:", error);
    await prisma.$disconnect();
    process.exit(1);
  });
