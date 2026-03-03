import {useMemo, useState} from "react";
import {
    Paper,
    Typography,
    Grid,
    TextField,
    MenuItem,
    Button,
    Stack,
    Divider,
} from "@mui/material";
import MapPickerComponent from "./MapPickerComponent";

const GENRES = [
    {value: "H", label: "Homme"},
    {value: "F", label: "Femme"},
    {value: "A", label: "Autre / N.S.P."},
];

export default function PersonForm({onSubmit, submitLabel = "Ajouter"}) {
    const initial = useMemo(
        () => ({
            nom: "",
            prenom: "",
            age: "",
            adresse: "",
            genre: "H",
            gpsLat: "",
            gpsLng: "",
        }),
        []
    );
    const [form, setForm] = useState(initial);

    const handleSubmit = (e: { preventDefault: () => void; }) => {
        e.preventDefault();

        const ageNumber = Number(form.age);
        if (!Number.isFinite(ageNumber) || ageNumber < 0) return;

        const lat = Number(form.gpsLat);
        const lng = Number(form.gpsLng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

        onSubmit({
            nom: form.nom.trim(),
            prenom: form.prenom.trim(),
            age: ageNumber,
            adresse: form.adresse.trim(),
            genre: form.genre,
            gps: {lat, lng},
        });

        setForm(initial);
    };

    return (
        <Paper sx={{p: 3}} elevation={2}>
            <Typography variant="h6" gutterBottom>
                Formulaire
            </Typography>

            <form onSubmit={handleSubmit}>
                <Grid container spacing={2}>
                    <Grid size={{xs: 12, sm: 6}}>
                        <TextField
                            label="Nom"
                            value={form.nom}
                            onChange={(e) => setForm((f) => ({...f, nom: e.target.value}))}
                            fullWidth
                            required
                        />
                    </Grid>
                    <Grid size={{xs: 12, sm: 6}}>
                        <TextField
                            label="Prénom"
                            value={form.prenom}
                            onChange={(e) => setForm((f) => ({...f, prenom: e.target.value}))}
                            fullWidth
                            required
                        />
                    </Grid>
                    <Grid size={{xs: 12, sm: 6}}>
                        <TextField
                            label="Âge"
                            type="number"
                            value={form.age}
                            onChange={(e) => setForm((f) => ({...f, age: e.target.value}))}
                            fullWidth
                            inputProps={{min: 0}}
                            required
                        />
                    </Grid>

                    <Grid size={{xs: 12, sm: 6}}>
                        <TextField
                            select
                            label="Genre"
                            value={form.genre}
                            onChange={(e) => setForm((f) => ({...f, genre: e.target.value}))}
                            fullWidth
                            required
                        >
                            {GENRES.map((g) => (

                                // Dans votre composant, remplacez le bloc par :
                                <MenuItem key={g.value} value={g.value}>
                                    {g.label}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                    <Grid size={{xs: 12, sm: 12}}>
                        <TextField
                            label="Adresse"
                            value={form.adresse}
                            onChange={(e) => setForm((f) => ({...f, adresse: e.target.value}))}
                            fullWidth
                            required
                        />
                    </Grid>

                    <Grid size={{xs: 12}}>
                        <Divider sx={{my: 1}}/>
                        <Typography variant="subtitle1" sx={{mb: 1}}>
                            Coordonnées GPS (clique sur la carte)
                        </Typography>
                    </Grid>

                    <Grid size={{xs: 12, sm: 6}}>
                        <TextField
                            label="Latitude"
                            value={form.gpsLat}
                            onChange={(e) => setForm((f) => ({...f, gpsLat: e.target.value}))}
                            fullWidth
                            required
                        />
                    </Grid>
                    <Grid size={{xs: 12, sm: 6}}>
                        <TextField
                            label="Longitude"
                            value={form.gpsLng}
                            onChange={(e) => setForm((f) => ({...f, gpsLng: e.target.value}))}
                            fullWidth
                            required
                        />
                    </Grid>

                    <Grid size={{xs: 12}}>
                        <MapPickerComponent
                            value={
                                form.gpsLat && form.gpsLng
                                    ? {lat: Number(form.gpsLat), lng: Number(form.gpsLng)}
                                    : null
                            }
                            onChange={({lat, lng}) =>
                                setForm((f) => ({...f, gpsLat: String(lat), gpsLng: String(lng)}))
                            }
                            height={320}
                        />
                    </Grid>

                    <Grid size={{xs: 12}}>
                        <Stack direction="row" spacing={2}>
                            <Button type="submit" variant="contained">
                                {submitLabel}
                            </Button>
                            <Button type="button" variant="outlined" onClick={() => setForm(initial)}>
                                Réinitialiser
                            </Button>
                            <Button
                                type="button"
                                variant="text"
                                onClick={() => setForm((f) => ({...f, gpsLat: "", gpsLng: ""}))}
                            >
                                Effacer GPS
                            </Button>
                        </Stack>
                    </Grid>
                </Grid>
            </form>
        </Paper>
    );
}