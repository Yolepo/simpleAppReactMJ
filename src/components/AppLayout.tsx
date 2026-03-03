import {Outlet, Link as RouterLink, useNavigate} from "react-router-dom";
import {
    AppBar,
    Toolbar,
    Typography,
    Button,
    Box,
    IconButton,
    Container,
} from "@mui/material";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import {useThemeMode} from "../contexts/ThemeModeContextProvider.tsx";
import {useAuth} from "../contexts/AuthContextProvider.tsx";

export default function AppLayout() {
    const {mode, toggleMode} = useThemeMode();
    const {logout} = useAuth();
    const navigate = useNavigate();

    const onLogout = () => {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-expect-error
        logout();
        navigate("/login", {replace: true});
    };

    return (
        <Box sx={{minHeight: "100vh"}}>
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6" sx={{flexGrow: 1}}>
                        My MUI App
                    </Typography>

                    <Button color="inherit" component={RouterLink} to="/app/form">
                        Formulaire
                    </Button>
                    <Button color="inherit" component={RouterLink} to="/app/list">
                        Tableau
                    </Button>
                    <Button color="inherit" component={RouterLink} to="/app/map">
                        Carte
                    </Button>

                    <IconButton color="inherit" onClick={toggleMode} aria-label="toggle theme">
                        {mode === "dark" ? <LightModeIcon/> : <DarkModeIcon/>}
                    </IconButton>

                    <Button color="inherit" onClick={onLogout}>
                        Déconnexion
                    </Button>
                </Toolbar>
            </AppBar>

            <Container maxWidth={false} disableGutters sx={{py: 3, px: "5vw"}}>
                <Outlet/>
            </Container>
        </Box>
    );
}