import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import FormPage from "./pages/FormPage";
import ListPage from "./pages/ListPage";
import ProtectedRoute from "./routes/ProtectedRouteComponent.tsx";
import AppLayout from "./components/AppLayout";
import MapPage from "./pages/MapPageWithMarkers.tsx";
import TauriDemoPage from "./pages/TauriDemoPage.tsx";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />

                <Route
                    path="/app"
                    element={
                        <ProtectedRoute>
                            <AppLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<Navigate to="/app/form" replace />} />
                    <Route path="form" element={<FormPage />} />
                    <Route path="list" element={<ListPage />} />
                    <Route path="map" element={<MapPage />} />
                    <Route path="tauri-demo" element={<TauriDemoPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}