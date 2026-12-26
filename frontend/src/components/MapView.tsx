import React, { useEffect, useMemo, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  useMap,
  GeoJSON,
  Circle,
  Polyline,
  Marker,
  Tooltip,
  Popup,
} from 'react-leaflet';
import L from 'leaflet';
import type { LatLngBoundsExpression } from 'leaflet';
import type { RegionResponse, SimulateResponse, HospitalInfo } from '../types';

interface MapViewProps {
  region?: RegionResponse | null;
  simulation?: SimulateResponse | null;
}

export type LabelPosition = 'left' | 'right' | 'above' | 'below';

export const LABEL_POSITIONS: Record<string, LabelPosition> = {
  h1: 'right', // Sion Hospital
  h2: 'right', // Bhabha (Kurla)
  h3: 'left', // Lilavati
  h4: 'above', // Asian Heart
  h5: 'left', // Guru Nanak
  h6: 'right', // KJ Somaiya
  h7: 'left', // SL Raheja
  h8: 'above', // Surana Sethia
};

const SHORT_NAMES: Record<string, string> = {
  h1: 'Sion Hospital',
  h2: 'Bhabha (Kurla)',
  h3: 'Lilavati',
  h4: 'Asian Heart',
  h5: 'Guru Nanak',
  h6: 'KJ Somaiya',
  h7: 'SL Raheja',
  h8: 'Surana Sethia',
};

const getShortHospitalName = (id: string, name: string): string => {
  return SHORT_NAMES[id] || name.slice(0, 14);
};

const createHospitalIcon = (
  id: string,
  name: string,
  isIsolated: boolean,
  position: LabelPosition = 'right',
  showAllNames: boolean
) => {
  const shortName = getShortHospitalName(id, name);
  const statusClass = isIsolated ? 'is-isolated' : 'is-operational';
  const positionClass = `label-${position}`;
  const visibilityClass = isIsolated || showAllNames ? 'label-visible' : 'label-hover-only';

  const html = `
    <div class="hospital-marker-root ${statusClass} ${positionClass} ${visibilityClass}">
      <div class="hospital-circle">H</div>
      <div class="hospital-marker-pill">
        <span class="hospital-short-name">${shortName}</span>
        ${
          isIsolated
            ? `<span class="hospital-isolated-tag">Isolated</span>`
            : ''
        }
      </div>
    </div>
  `;

  return L.divIcon({
    className: 'custom-hospital-marker',
    html,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
};

const createZoneDotIcon = (color: string) =>
  L.divIcon({
    className: 'custom-zone-dot',
    html: `<div class="zone-dot" style="background: ${color};"></div>`,
    iconSize: [10, 10],
    iconAnchor: [5, 5],
  });

interface HospitalMarkersProps {
  hospitals?: HospitalInfo[];
  simulation?: SimulateResponse | null;
  showAllNames: boolean;
}

const HospitalMarkers: React.FC<HospitalMarkersProps> = ({
  hospitals = [],
  simulation,
  showAllNames,
}) => {
  if (!hospitals || hospitals.length === 0) return null;

  // Isolated hospitals draw above operational ones
  const sortedHospitals = [...hospitals].sort((a, b) => {
    const aIso =
      simulation?.cascade.hospitals.find((h) => h.id === a.id)?.status ===
      'ISOLATED'
        ? 1
        : 0;
    const bIso =
      simulation?.cascade.hospitals.find((h) => h.id === b.id)?.status ===
      'ISOLATED'
        ? 1
        : 0;
    return aIso - bIso;
  });

  return (
    <>
      {sortedHospitals.map((hospital) => {
        const statusObj = simulation?.cascade.hospitals.find(
          (h) => h.id === hospital.id
        );
        const isIsolated = statusObj?.status === 'ISOLATED';
        const position = LABEL_POSITIONS[hospital.id] || 'right';
        const elevation =
          (hospital as any).elevation ?? (hospital as any).elevation_m;

        const icon = createHospitalIcon(
          hospital.id,
          hospital.name,
          isIsolated,
          position,
          showAllNames
        );

        return (
          <Marker
            key={`${hospital.id}-${isIsolated}-${position}-${showAllNames}`}
            position={[hospital.lat, hospital.lon]}
            icon={icon}
            pane="hospitalsPane"
            zIndexOffset={isIsolated ? 1000 : 0}
          >
            <Popup offset={[0, -6]}>
              <div className="p-0.5 font-sans">
                <div className="font-semibold text-[13px] text-[var(--color-ink)] mb-0.5">
                  {hospital.name}
                </div>
                <div
                  className="text-[12px] font-medium"
                  style={{
                    color: isIsolated ? 'var(--color-severe)' : 'var(--color-low)',
                  }}
                >
                  {isIsolated ? 'Isolated' : 'Operational'}
                </div>
                {elevation !== undefined && elevation !== null ? (
                  <div className="text-[12px] text-[var(--color-ink-secondary)] mt-0.5 tabular-nums">
                    Elevation: {elevation} m
                  </div>
                ) : null}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
};

// Controller for bounds fitting and pane initialization
const MapController: React.FC<{ bbox?: [number, number, number, number] }> = ({
  bbox,
}) => {
  const map = useMap();

  useEffect(() => {
    const customPanes = [
      { name: 'roadsPane', zIndex: 350 },
      { name: 'closedRoadsPane', zIndex: 360 },
      { name: 'reroutePane', zIndex: 370 },
      { name: 'floodPane', zIndex: 380 },
      { name: 'zonesPane', zIndex: 390 },
      { name: 'hospitalsPane', zIndex: 600 },
    ];

    for (const p of customPanes) {
      let paneEl = map.getPane(p.name);
      if (!paneEl) {
        paneEl = map.createPane(p.name);
      }
      paneEl.style.zIndex = String(p.zIndex);
    }

    const applyBounds = () => {
      map.invalidateSize();
      if (bbox && bbox.length === 4) {
        const [west, south, east, north] = bbox;
        const bounds: LatLngBoundsExpression = [
          [south, west],
          [north, east],
        ];
        const lBounds = L.latLngBounds([south, west], [north, east]);
        map.fitBounds(bounds, { padding: [20, 20], maxZoom: 14 });
        map.setMaxBounds(lBounds.pad(0.06));
        map.setMinZoom(13);
      }
    };

    applyBounds();
    const timer = setTimeout(applyBounds, 120);
    return () => clearTimeout(timer);
  }, [map, bbox]);

  return null;
};

export const MapView: React.FC<MapViewProps> = ({ region, simulation }) => {
  const [showAllNames, setShowAllNames] = useState<boolean>(false);

  const west = region?.bbox?.[0] ?? 72.82;
  const south = region?.bbox?.[1] ?? 19.02;
  const east = region?.bbox?.[2] ?? 72.905;
  const north = region?.bbox?.[3] ?? 19.095;

  const centerLat = (south + north) / 2;
  const centerLon = (west + east) / 2;

  const canvasRenderer = useMemo(() => L.canvas({ padding: 0.5 }), []);

  // Separate base roads from closed roads using properties.id
  const closedSet = useMemo(
    () => new Set(simulation?.flood?.closed_edge_ids || []),
    [simulation?.flood?.closed_edge_ids]
  );

  const { openRoads, closedRoads } = useMemo(() => {
    if (!region?.roads?.features) return { openRoads: [], closedRoads: [] };
    const open: any[] = [];
    const closed: any[] = [];
    for (const f of region.roads.features) {
      if (closedSet.has(f.properties?.id)) {
        closed.push(f);
      } else {
        open.push(f);
      }
    }
    return { openRoads: open, closedRoads: closed };
  }, [region?.roads?.features, closedSet]);

  const openRoadsGeoJSON = useMemo(
    () => ({
      type: 'FeatureCollection' as const,
      features: openRoads,
    }),
    [openRoads]
  );

  const closedRoadsGeoJSON = useMemo(
    () => ({
      type: 'FeatureCollection' as const,
      features: closedRoads,
    }),
    [closedRoads]
  );

  return (
    <div className="flex-1 h-full relative bg-[var(--color-bg)] overflow-hidden">
      <MapContainer
        center={[centerLat, centerLon]}
        zoom={14}
        minZoom={13}
        maxBounds={
          region?.bbox
            ? [
                [region.bbox[1] - 0.005, region.bbox[0] - 0.005],
                [region.bbox[3] + 0.005, region.bbox[2] + 0.005],
              ]
            : undefined
        }
        maxBoundsViscosity={0.8}
        className="w-full h-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        <MapController bbox={region?.bbox} />

        {/* Quiet base road network (#94A3B8, weight 0.8, opacity 0.35) */}
        {openRoads.length > 0 && (
          <GeoJSON
            key={`open-roads-${openRoads.length}`}
            data={openRoadsGeoJSON}
            pane="roadsPane"
            style={() => ({
              color: '#94A3B8',
              weight: 0.8,
              opacity: 0.35,
              renderer: canvasRenderer,
            })}
          />
        )}

        {/* Closed roads (#FF453A, weight 3) */}
        {closedRoads.length > 0 && (
          <GeoJSON
            key={`closed-roads-${closedRoads.length}-${simulation?.inputs_effective?.rain_mm_hr}`}
            data={closedRoadsGeoJSON}
            pane="closedRoadsPane"
            style={() => ({
              color: '#FF453A',
              weight: 3,
              opacity: 0.95,
              renderer: canvasRenderer,
            })}
          />
        )}

        {/* Reroute lines (#30D158, weight 3) */}
        {simulation?.cascade.zones.map((zone) => {
          if (zone.status !== 'REROUTED' || !zone.route?.coordinates) {
            return null;
          }
          const positions: [number, number][] = zone.route.coordinates.map(
            ([lon, lat]: [number, number]) => [lat, lon]
          );
          return (
            <Polyline
              key={`reroute-${zone.id}`}
              positions={positions}
              pane="reroutePane"
              pathOptions={{
                color: '#30D158',
                weight: 3,
                opacity: 0.95,
              }}
            />
          );
        })}

        {/* Flood circles (#0A84FF, fill opacity 0.18, no stroke) */}
        {simulation?.flood.flooded_nodes.map((node, i) => {
          const radiusMeters = Math.min(
            45,
            Math.max(20, 20 + node.depth_m * 35)
          );
          return (
            <Circle
              key={`flood-${i}-${node.lat}-${node.lon}`}
              center={[node.lat, node.lon]}
              radius={radiusMeters}
              pane="floodPane"
              pathOptions={{
                stroke: false,
                fillColor: '#0A84FF',
                fillOpacity: 0.18,
                renderer: canvasRenderer,
              }}
            />
          );
        })}

        {/* Zones: 10px dot per zone; large population circle ONLY when status !== OK (14% fill, thin stroke) */}
        {region?.zones.map((zone) => {
          const statusObj = simulation?.cascade.zones.find(
            (z) => z.id === zone.id
          );
          const status = statusObj?.status ?? 'OK';
          const isAffected = status !== 'OK';

          let color = '#30D158'; // OK
          let statusLabel = 'Normal';
          if (status === 'REROUTED') {
            color = '#FF9F0A';
            statusLabel = 'Rerouted';
          } else if (status === 'CUT_OFF') {
            color = '#FF453A';
            statusLabel = 'Cut off';
          }

          const radius = Math.round(
            Math.sqrt(zone.population / 1000) * 1.3 + 6
          );

          return (
            <React.Fragment key={zone.id}>
              {isAffected && (
                <Circle
                  center={[zone.lat, zone.lon]}
                  radius={radius * 12}
                  pane="zonesPane"
                  interactive={false}
                  pathOptions={{
                    color,
                    fillColor: color,
                    fillOpacity: 0.14,
                    weight: 1.5,
                  }}
                />
              )}
              <Marker
                position={[zone.lat, zone.lon]}
                icon={createZoneDotIcon(color)}
                pane="zonesPane"
              >
                <Tooltip direction="top" offset={[0, -6]}>
                  <div className="font-medium text-[12px] text-[var(--color-ink)]">
                    {zone.name}
                  </div>
                  <div className="text-[12px] text-[var(--color-ink-secondary)] tabular-nums">
                    {zone.population.toLocaleString()} residents ·{' '}
                    <span className="font-medium" style={{ color }}>
                      {statusLabel}
                    </span>
                  </div>
                  {statusObj?.extra_km ? (
                    <div className="text-[12px] tabular-nums text-[var(--color-moderate)]">
                      +{statusObj.extra_km.toFixed(1)} km detour
                    </div>
                  ) : null}
                </Tooltip>
              </Marker>
            </React.Fragment>
          );
        })}

        {/* Hospital 22px circular "H" markers */}
        <HospitalMarkers
          hospitals={region?.hospitals}
          simulation={simulation}
          showAllNames={showAllNames}
        />
      </MapContainer>

      {/* Small "Show all names" toggle (default off) */}
      <div className="absolute top-3.5 right-3.5 z-[1000]">
        <button
          type="button"
          onClick={() => setShowAllNames((prev) => !prev)}
          aria-pressed={showAllNames}
          className={`min-h-[32px] px-3 text-[12px] font-medium rounded-full border shadow-[var(--shadow-popover)] transition-colors ${
            showAllNames
              ? 'bg-[var(--color-accent)] text-white border-[var(--color-accent)]'
              : 'bg-[var(--color-map-chrome)] text-[var(--color-ink)] border-[var(--color-divider)] hover:bg-[var(--color-raised)]'
          }`}
        >
          Show all names
        </button>
      </div>

      {/* Single small bottom-left legend chip */}
      <div className="absolute bottom-3.5 left-3.5 z-[1000] bg-[var(--color-map-chrome)] px-3 py-1.5 rounded-full border border-[var(--color-divider)] shadow-[var(--shadow-popover)] pointer-events-none flex items-center gap-3.5 text-[12px] text-[var(--color-ink)]">
        <span className="flex items-center gap-1.5 whitespace-nowrap">
          <span
            className="w-3 h-[3px] rounded-full shrink-0"
            style={{ backgroundColor: 'var(--color-red)' }}
          />
          Closed road
        </span>
        <span className="flex items-center gap-1.5 whitespace-nowrap">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: 'var(--color-red)' }}
          />
          Isolated hospital
        </span>
        <span className="flex items-center gap-1.5 whitespace-nowrap">
          <span
            className="w-3 h-[3px] rounded-full shrink-0"
            style={{ backgroundColor: 'var(--color-green)' }}
          />
          Safe route
        </span>
        <span className="flex items-center gap-1.5 whitespace-nowrap">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: 'var(--color-blue)' }}
          />
          Flooded area
        </span>
      </div>
    </div>
  );
};
