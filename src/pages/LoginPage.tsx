import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Paper, TextField, Typography, Button, Stack } from "@mui/material";
import { useAuth } from "../contexts/AuthContextProvider.tsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    // @ts-ignore
    const ok = await login(form);
    if (!ok) return setError("Identifiants invalides.");
    navigate("/app/form", { replace: true });
  };

  return (
    <Box sx={{ display: "grid", placeItems: "center", minHeight: "80vh" }}>
      <Paper sx={{ p: 3, width: "100%", maxWidth: 420 }} elevation={3}>
        <Typography variant="h5" gutterBottom>
          Connexion
        </Typography>

        <Box component="form" onSubmit={onSubmit}>
          <Stack spacing={2}>
            <TextField
              label="Nom d'utilisateur"
              value={form.username}
              onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
              autoComplete="username"
              required
            />
            <TextField
              label="Mot de passe"
              type="password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              autoComplete="current-password"
              required
            />
            {error && (
              <Typography color="error" variant="body2">
                {error}
              </Typography>
            )}
            <Button type="submit" variant="contained">
              Se connecter
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
