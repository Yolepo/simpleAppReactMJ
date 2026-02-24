import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import FormPage from "./pages/FormPage";
import ListPage from "./pages/ListPage";
import ProtectedRoute from "./routes/ProtectedRouteComponent.tsx";
import AppLayout from "./components/AppLayout";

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
                </Route>

                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}