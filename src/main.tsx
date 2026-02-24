import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthProvider } from "./contexts/AuthContextProvider.tsx";
import { ThemeModeProvider } from "./contexts/ThemeModeContextProvider.tsx";
import { PeopleProvider } from "./contexts/PeopleContextProvider.tsx";

import "leaflet/dist/leaflet.css";

const rootElement = document.getElementById("root");
if (!rootElement) {
    throw new Error('Root element with id="root" was not found.');
}

ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
        <ThemeModeProvider>
            <AuthProvider>
                <PeopleProvider>
                    <App />
                </PeopleProvider>
            </AuthProvider>
        </ThemeModeProvider>
    </React.StrictMode>
);