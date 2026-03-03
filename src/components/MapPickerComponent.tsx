import { useEffect, useMemo } from "react";
import { Box } from "@mui/material";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";

type LatLng = { lat: number; lng: number };

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function ClickHandler({ onPick }: { onPick: (pos: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function InvalidateSizeOnMount() {
  const map = useMap();

  useEffect(() => {
    // Important : Leaflet a parfois besoin d'un "reflow" après montage
    const t = window.setTimeout(() => {
      map.invalidateSize();
    }, 0);

    return () => window.clearTimeout(t);
  }, [map]);

  return null;
}

export default function MapPickerComponent({
                                             value,
                                             onChange,
                                             height = 320,
                                           }: {
  value: LatLng | null;
  onChange: (pos: LatLng) => void;
  height?: number;
  testId?: string;
}) {
  const center = useMemo<LatLng>(() => value ?? { lat: 48.8566, lng: 2.3522 }, [value]);

  return (
      <Box
          data-testid="gps-map"
          sx={{ height, width: "100%", borderRadius: 1, overflow: "hidden", backgroundColor: "red" }}
      >
        <MapContainer
            center={center}
            zoom={value ? 14 : 5}
            style={{ height: "100%", width: "100%" }}
            scrollWheelZoom
        >
          <InvalidateSizeOnMount />

          <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <ClickHandler onPick={onChange} />

          {value && (
              <Marker
                  position={value}
                  icon={markerIcon}
                  draggable
                  eventHandlers={{
                    dragend: (e) => {
                      const latlng = (e.target as L.Marker).getLatLng();
                      onChange({ lat: latlng.lat, lng: latlng.lng });
                    },
                  }}
              />
          )}
        </MapContainer>
      </Box>
  );
}