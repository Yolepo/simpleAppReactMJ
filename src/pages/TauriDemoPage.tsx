import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { type UnlistenFn } from "@tauri-apps/api/event";
import { invoke, listen } from "../lib/tauri-bridge";

export default function TauriDemoPage() {
  // ── Ubuntu version ────────────────────────────────────────────────────────
  const [value, setValue] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await invoke<string>("get_ubuntu_version");
      setValue(res);
    } catch (e) {
      setValue("");
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  // ── Scanner QR code ───────────────────────────────────────────────────────
  const [connectedPort, setConnectedPort] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string>("");
  const [scans, setScans] = useState<{ value: string; at: string }[]>([]);
  const unlistensRef = useRef<UnlistenFn[]>([]);

  // Surveillance de présence du scanner (toujours active)
  useEffect(() => {
    let cancelled = false;
    const unlistens: UnlistenFn[] = [];

    const setup = async () => {
      const ul1 = await listen<string>("scanner-connected", (e) => {
        setConnectedPort(e.payload);
      });
      if (cancelled) { ul1(); return; }
      unlistens.push(ul1);

      const ul2 = await listen<string>("scanner-disconnected", () => {
        setConnectedPort(null);
        setScanning((prev) => {
          if (prev) void invoke("stop_scanner").catch(() => undefined);
          return false;
        });
      });
      if (cancelled) { ul2(); return; }
      unlistens.push(ul2);

      const ul3 = await listen<string>("scanner-data", (e) => {
        setScans((prev) => [
          { value: e.payload, at: new Date().toLocaleTimeString() },
          ...prev,
        ]);
      });
      if (cancelled) { ul3(); return; }
      unlistens.push(ul3);

      unlistensRef.current = unlistens;
      await invoke("start_monitor");
    };

    void setup();

    return () => {
      cancelled = true;
      unlistensRef.current.forEach((fn) => fn());
      unlistensRef.current = [];
      void invoke("stop_monitor").catch(() => undefined);
      void invoke("stop_scanner").catch(() => undefined);
    };
  }, []);

  const toggleScanner = async () => {
    setScanError("");
    if (scanning) {
      try {
        await invoke("stop_scanner");
      } catch {
        // ignore
      }
      setScanning(false);
    } else {
      try {
        await invoke("start_scanner", { port: connectedPort });
        setScanning(true);
      } catch (e) {
        setScanError(String(e));
      }
    }
  };

  return (
    <Paper sx={{ p: 3 }} elevation={2}>
      <Stack spacing={2}>
        <Typography variant="h6">Tauri Demo</Typography>

        <Alert severity="info">
          Cette page appelle une commande Rust (Tauri) pour lire{" "}
          <code>/etc/os-release</code> et afficher la version d'Ubuntu.
        </Alert>

        <Button variant="contained" onClick={load} disabled={loading}>
          {loading ? "Chargement..." : "Rafraîchir"}
        </Button>

        {error && <Alert severity="error">{error}</Alert>}

        {value && (
          <Typography variant="body1">
            <strong>Système :</strong> {value}
          </Typography>
        )}

        <Divider />

        {/* ── Section scanner ── */}
        <Typography variant="h6">Scanner QR code (port série)</Typography>

        <Stack direction="row" spacing={2} alignItems="center">
          {connectedPort ? (
            <Chip label={connectedPort} color="success" size="small" />
          ) : (
            <Chip label="Aucun scanner détecté" color="default" size="small" />
          )}

          <Button
            variant="contained"
            color={scanning ? "error" : "success"}
            onClick={toggleScanner}
            disabled={!connectedPort}
          >
            {scanning ? "Arrêter le scanner" : "Démarrer le scanner"}
          </Button>

          {scanning && (
            <Chip label="En écoute…" color="success" size="small" />
          )}
        </Stack>

        {scanError && <Alert severity="error">{scanError}</Alert>}

        {scans.length > 0 && (
          <>
            <Typography variant="subtitle2">
              Codes scannés ({scans.length}) :
            </Typography>
            <List
              dense
              sx={{
                maxHeight: 300,
                overflow: "auto",
                bgcolor: "grey.100",
                borderRadius: 1,
              }}
            >
              {scans.map((s, i) => (
                <ListItem key={i} divider>
                  <ListItemText
                    primary={s.value}
                    secondary={s.at}
                    primaryTypographyProps={{ fontFamily: "monospace" }}
                  />
                </ListItem>
              ))}
            </List>
            <Button variant="text" size="small" onClick={() => setScans([])}>
              Effacer l'historique
            </Button>
          </>
        )}
      </Stack>
    </Paper>
  );
}
