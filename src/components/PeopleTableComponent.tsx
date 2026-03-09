import React, { useEffect, useMemo, useState } from "react";
import {
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Checkbox,
    IconButton,
    Button,
    Stack,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    TableSortLabel,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";

const GENRES = [
    { value: "H", label: "Homme" },
    { value: "F", label: "Femme" },
    { value: "A", label: "Autre / N.S.P." },
];

type RowId = string | number;

const MAX_RENDERED_ROWS = 200;
const BUFFER_ROWS = 20;
const ROW_HEIGHT = 52;

type SortKey = "__index" | "nom" | "prenom" | "age" | "adresse" | "genre" | "gps";
type SortDirection = "asc" | "desc";

function clamp(n: number, min: number, max: number) {
    return Math.max(min, Math.min(max, n));
}

function compare(a: unknown, b: unknown) {
    if (a == null && b == null) return 0;
    if (a == null) return -1;
    if (b == null) return 1;

    if (typeof a === "number" && typeof b === "number") return a - b;

    return String(a).localeCompare(String(b), "fr", { sensitivity: "base", numeric: true });
}

export default function PeopleTable({ people, onDelete, onDeleteMany, onUpdate }) {
    const rawRows = useMemo(() => people ?? [], [people]);

    const rowIndexById = useMemo(() => {
        const map = new Map<RowId, number>();
        rawRows.forEach((r, i: number) => map.set(r.id, i));
        return map;
    }, [rawRows]);

    const [sortKey, setSortKey] = useState<SortKey>("__index");
    const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

    const toggleSort = (key: SortKey) => {
        if (sortKey !== key) {
            setSortKey(key);
            setSortDirection("asc");
            return;
        }
        setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    };

    const getGenreLabel = (value: string) => GENRES.find((g) => g.value === value)?.label ?? value;

    const [search, setSearch] = useState("");

    const filteredRows = useMemo(() => {
        const q = search.trim().toLocaleLowerCase("fr");
        if (!q) return rawRows;

        const rowToText = (row) => {
            const genreLabel = getGenreLabel(row.genre);
            const gpsText = row.gps ? `${row.gps.lat}, ${row.gps.lng}` : "";
            return [
                row.nom,
                row.prenom,
                row.age,
                row.adresse,
                row.genre,
                genreLabel,
                gpsText,
            ]
                .filter((v) => v != null)
                .join(" ")
                .toLocaleLowerCase("fr");
        };

        return rawRows.filter((row) => rowToText(row).includes(q));
    }, [rawRows, search]);

    const allRows = useMemo(() => {
        const copy = [...filteredRows];

        const getSortableValue = (row): unknown => {
            switch (sortKey) {
                case "__index":
                    return rowIndexById.get(row.id) ?? 0;
                case "nom":
                    return row.nom;
                case "prenom":
                    return row.prenom;
                case "age":
                    return Number(row.age);
                case "adresse":
                    return row.adresse;
                case "genre":
                    return getGenreLabel(row.genre);
                case "gps":
                    return row.gps ? `${row.gps.lat},${row.gps.lng}` : "";
                default:
                    return "";
            }
        };

        copy.sort((ra, rb) => {
            const base = compare(getSortableValue(ra), getSortableValue(rb));
            return sortDirection === "asc" ? base : -base;
        });

        return copy;
    }, [filteredRows, sortKey, sortDirection, rowIndexById]);

    const [selectedIds, setSelectedIds] = useState<Set<RowId>>(() => new Set());

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedIds((prev) => {
            if (prev.size === 0) return prev;
            const allowed = new Set(rawRows.map((r) => r.id));
            const next = new Set<RowId>();
            prev.forEach((id) => {
                if (allowed.has(id)) next.add(id);
            });
            return next;
        });
    }, [rawRows]);

    const [windowStart, setWindowStart] = useState(0);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setWindowStart(0);
    }, [search]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setWindowStart((prev) => clamp(prev, 0, Math.max(0, allRows.length - MAX_RENDERED_ROWS)));
    }, [allRows.length]);

    const windowEnd = Math.min(allRows.length, windowStart + MAX_RENDERED_ROWS);
    const windowRows = useMemo(
        () => allRows.slice(windowStart, windowEnd),
        [allRows, windowStart, windowEnd]
    );

    const topSpacerHeight = windowStart * ROW_HEIGHT;
    const bottomSpacerHeight = (allRows.length - windowEnd) * ROW_HEIGHT;

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const el = e.currentTarget;
        const firstVisibleIndex = Math.floor(el.scrollTop / ROW_HEIGHT);
        const desiredStart = firstVisibleIndex - BUFFER_ROWS;
        const maxStart = Math.max(0, allRows.length - MAX_RENDERED_ROWS);
        const nextStart = clamp(desiredStart, 0, maxStart);
        if (nextStart !== windowStart) setWindowStart(nextStart);
    };

    const windowIds = useMemo(() => windowRows.map((r) => r.id as RowId), [windowRows]);

    const selectedWindowCount = useMemo(() => {
        let count = 0;
        for (const id of windowIds) if (selectedIds.has(id)) count += 1;
        return count;
    }, [windowIds, selectedIds]);

    const allWindowSelected = windowIds.length > 0 && selectedWindowCount === windowIds.length;
    const someWindowSelected = selectedWindowCount > 0 && !allWindowSelected;

    const toggleOne = (id: RowId) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const toggleAllWindow = () => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (allWindowSelected) windowIds.forEach((id) => next.delete(id));
            else windowIds.forEach((id) => next.add(id));
            return next;
        });
    };

    const deleteSelection = () => {
        onDeleteMany(Array.from(selectedIds));
        setSelectedIds(new Set());
    };

    const [editing, setEditing] = useState<any | null>(null);
    const [editForm, setEditForm] = useState<any | null>(null);

    const openEdit = (person) => {
        setEditing(person);
        setEditForm({
            nom: person.nom,
            prenom: person.prenom,
            age: person.age,
            adresse: person.adresse,
            genre: person.genre,
            gpsLat: person.gps?.lat ?? "",
            gpsLng: person.gps?.lng ?? "",
        });
    };

    const closeEdit = () => {
        setEditing(null);
        setEditForm(null);
    };

    const saveEdit = () => {
        const ageNumber = Number(editForm.age);
        if (!Number.isFinite(ageNumber) || ageNumber < 0) return;

        const lat = Number(editForm.gpsLat);
        const lng = Number(editForm.gpsLng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

        onUpdate(editing.id, {
            ...editForm,
            nom: editForm.nom.trim(),
            prenom: editForm.prenom.trim(),
            age: ageNumber,
            adresse: editForm.adresse.trim(),
            gps: { lat, lng },
        });
        closeEdit();
    };

    return (
        <Paper
            sx={{
                p: 2,
                mx: "5vw",
                width: "auto",
                maxWidth: "calc(100vw - 10vw)", // 5vw à gauche + 5vw à droite
            }}
            elevation={2}
        >
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <Typography variant="h6">
                    Récapitulatif (affiché: {windowRows.length} / total: {allRows.length})
                </Typography>

                <Button
                    variant="outlined"
                    color="error"
                    disabled={selectedIds.size === 0}
                    onClick={deleteSelection}
                >
                    Supprimer la sélection ({selectedIds.size})
                </Button>
            </Stack>

            <TextField
                label="Rechercher"
                placeholder="Filtrer sur toutes les colonnes…"
                value={search}
                fullWidth
                size="small"
                sx={{ mb: 2 }}
                onChange={(e) => setSearch(e.target.value)}
                onKeyUp={(e) => setSearch((e.target as HTMLInputElement).value)}
            />

            <TableContainer
                sx={{
                    maxHeight: "80vh",
                    width: "auto",
                    overflowX: "auto",
                }}
                onScroll={handleScroll}
            >
                <Table
                    stickyHeader
                    size="small"
                    sx={{
                        width: "100%",
                        tableLayout: "fixed", // clé: force les colonnes à rentrer dans le conteneur
                    }}
                >
                    <TableHead>
                        <TableRow>
                            <TableCell padding="checkbox">
                                <Checkbox
                                    checked={allWindowSelected}
                                    indeterminate={someWindowSelected}
                                    onChange={toggleAllWindow}
                                    inputProps={{ "aria-label": "select all rows in window" }}
                                />
                            </TableCell>

                            <TableCell align="right" sortDirection={sortKey === "__index" ? sortDirection : false}>
                                <TableSortLabel
                                    active={sortKey === "__index"}
                                    direction={sortKey === "__index" ? sortDirection : "asc"}
                                    onClick={() => toggleSort("__index")}
                                >
                                    #
                                </TableSortLabel>
                            </TableCell>

                            <TableCell sortDirection={sortKey === "nom" ? sortDirection : false}>
                                <TableSortLabel
                                    active={sortKey === "nom"}
                                    direction={sortKey === "nom" ? sortDirection : "asc"}
                                    onClick={() => toggleSort("nom")}
                                >
                                    Nom
                                </TableSortLabel>
                            </TableCell>

                            <TableCell sortDirection={sortKey === "prenom" ? sortDirection : false}>
                                <TableSortLabel
                                    active={sortKey === "prenom"}
                                    direction={sortKey === "prenom" ? sortDirection : "asc"}
                                    onClick={() => toggleSort("prenom")}
                                >
                                    Prénom
                                </TableSortLabel>
                            </TableCell>

                            <TableCell sortDirection={sortKey === "age" ? sortDirection : false}>
                                <TableSortLabel
                                    active={sortKey === "age"}
                                    direction={sortKey === "age" ? sortDirection : "asc"}
                                    onClick={() => toggleSort("age")}
                                >
                                    Âge
                                </TableSortLabel>
                            </TableCell>

                            <TableCell sortDirection={sortKey === "adresse" ? sortDirection : false}>
                                <TableSortLabel
                                    active={sortKey === "adresse"}
                                    direction={sortKey === "adresse" ? sortDirection : "asc"}
                                    onClick={() => toggleSort("adresse")}
                                >
                                    Adresse
                                </TableSortLabel>
                            </TableCell>

                            <TableCell sortDirection={sortKey === "genre" ? sortDirection : false}>
                                <TableSortLabel
                                    active={sortKey === "genre"}
                                    direction={sortKey === "genre" ? sortDirection : "asc"}
                                    onClick={() => toggleSort("genre")}
                                >
                                    Genre
                                </TableSortLabel>
                            </TableCell>

                            <TableCell sortDirection={sortKey === "gps" ? sortDirection : false}>
                                <TableSortLabel
                                    active={sortKey === "gps"}
                                    direction={sortKey === "gps" ? sortDirection : "asc"}
                                    onClick={() => toggleSort("gps")}
                                >
                                    GPS
                                </TableSortLabel>
                            </TableCell>

                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {topSpacerHeight > 0 && (
                            <TableRow>
                                <TableCell colSpan={9} sx={{ p: 0, border: 0, height: topSpacerHeight }} />
                            </TableRow>
                        )}

                        {windowRows.map((p) => {
                            const idx = rowIndexById.get(p.id);
                            const indexLabel = typeof idx === "number" ? idx + 1 : "";
                            const checked = selectedIds.has(p.id);

                            return (
                                <TableRow key={p.id} hover sx={{ height: ROW_HEIGHT }}>
                                    <TableCell padding="checkbox">
                                        <Checkbox checked={checked} onChange={() => toggleOne(p.id)} />
                                    </TableCell>
                                    <TableCell align="right">{indexLabel}</TableCell>
                                    <TableCell>{p.nom}</TableCell>
                                    <TableCell>{p.prenom}</TableCell>
                                    <TableCell>{p.age}</TableCell>
                                    <TableCell>{p.adresse}</TableCell>
                                    <TableCell>{getGenreLabel(p.genre)}</TableCell>
                                    <TableCell>
                                        {p.gps ? `${Number(p.gps.lat).toFixed(5)}, ${Number(p.gps.lng).toFixed(5)}` : "-"}
                                    </TableCell>
                                    <TableCell align="right">
                                        <IconButton onClick={() => openEdit(p)} aria-label="edit">
                                            <EditIcon />
                                        </IconButton>
                                        <IconButton onClick={() => onDelete(p.id)} aria-label="delete" color="error">
                                            <DeleteIcon />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            );
                        })}

                        {bottomSpacerHeight > 0 && (
                            <TableRow>
                                <TableCell colSpan={9} sx={{ p: 0, border: 0, height: bottomSpacerHeight }} />
                            </TableRow>
                        )}

                        {allRows.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={9} align="center">
                                    Aucun enregistrement.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={!!editing} onClose={closeEdit} fullWidth maxWidth="sm">
                <DialogTitle>Éditer</DialogTitle>
                <DialogContent sx={{ pt: 1 }}>
                    {editForm && (
                        <Stack spacing={2} sx={{ mt: 1 }}>
                            <TextField
                                label="Nom"
                                value={editForm.nom}
                                onChange={(e) => setEditForm((f) => ({ ...f, nom: e.target.value }))}
                                fullWidth
                            />
                            <TextField
                                label="Prénom"
                                value={editForm.prenom}
                                onChange={(e) => setEditForm((f) => ({ ...f, prenom: e.target.value }))}
                                fullWidth
                            />
                            <TextField
                                label="Âge"
                                type="number"
                                value={editForm.age}
                                onChange={(e) => setEditForm((f) => ({ ...f, age: e.target.value }))}
                                inputProps={{ min: 0 }}
                                fullWidth
                            />
                            <TextField
                                label="Adresse"
                                value={editForm.adresse}
                                onChange={(e) => setEditForm((f) => ({ ...f, adresse: e.target.value }))}
                                fullWidth
                            />
                            <TextField
                                select
                                label="Genre"
                                value={editForm.genre}
                                onChange={(e) => setEditForm((f) => ({ ...f, genre: e.target.value }))}
                                fullWidth
                            >
                                {GENRES.map((g) => (
                                    <MenuItem key={g.value} value={g.value}>
                                        {g.label}
                                    </MenuItem>
                                ))}
                            </TextField>

                            <TextField
                                label="Latitude"
                                value={editForm.gpsLat}
                                fullWidth
                                InputProps={{ readOnly: true }}
                                helperText="Modifiable uniquement via la carte"
                            />
                            <TextField
                                label="Longitude"
                                value={editForm.gpsLng}
                                fullWidth
                                InputProps={{ readOnly: true }}
                                helperText="Modifiable uniquement via la carte"
                            />
                        </Stack>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={closeEdit}>Annuler</Button>
                    <Button onClick={saveEdit} variant="contained">
                        Enregistrer
                    </Button>
                </DialogActions>
            </Dialog>
        </Paper>
    );
}