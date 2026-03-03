import { useEffect, useMemo } from "react";
import { Paper, Typography, Box } from "@mui/material";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { usePeople } from "../contexts/PeopleContextProvider";

type LatLng = { lat: number; lng: number };

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function FitToMarkers({ points }: { points: LatLng[] }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;

    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [24, 24] });
  }, [map, points]);

  return null;
}

export default function MapPage() {
  const { people } = usePeople();

  const points = useMemo(() => {
    return (people ?? [])
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-expect-error
      .map((p) => ({
        id: p.id as string,
        nom: p.nom as string,
        prenom: p.prenom as string,
        adresse: p.adresse as string,
        gps: p.gps as LatLng | undefined,
      }))
      .filter((p) => p.gps && Number.isFinite(p.gps.lat) && Number.isFinite(p.gps.lng));
  }, [people]);

  const center = useMemo<LatLng>(() => {
    if (points.length > 0) return points[0]!.gps!;
    return { lat: 48.8566, lng: 2.3522 }; // Paris fallback
  }, [points]);

  return (
    <Paper sx={{ p: 2 }} elevation={2}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Carte ({points.length} marker{points.length > 1 ? "s" : ""})
      </Typography>

      <Box data-testid={"gps-map"} sx={{ height: "70vh", width: "100%", borderRadius: 1, overflow: "hidden" }}>
        <MapContainer
          center={center}
          zoom={points.length > 0 ? 12 : 5}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FitToMarkers points={points.map((p) => p.gps!)} />

          {points.map((p) => (
            <Marker key={p.id} position={p.gps!} icon={markerIcon}>
              <Popup>
                <strong>
                  {p.prenom} {p.nom}
                </strong>
                <br />
                {p.adresse}
                <br />
                {p.gps ? `${p.gps.lat.toFixed(5)}, ${p.gps.lng.toFixed(5)}` : ""}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </Box>
    </Paper>
  );
}
