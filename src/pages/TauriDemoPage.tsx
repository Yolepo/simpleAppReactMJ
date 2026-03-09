import { useEffect, useState } from "react";
import { Alert, Button, Paper, Stack, Typography } from "@mui/material";
import { invoke } from "@tauri-apps/api/core";

export default function TauriDemoPage() {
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

  return (
    <Paper sx={{ p: 3 }} elevation={2}>
      <Stack spacing={2}>
        <Typography variant="h6">Tauri Demo</Typography>

        <Alert severity="info">
          Cette page appelle une commande Rust (Tauri) pour lire <code>/etc/os-release</code> et afficher la version d’Ubuntu.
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
      </Stack>
    </Paper>
  );
}
