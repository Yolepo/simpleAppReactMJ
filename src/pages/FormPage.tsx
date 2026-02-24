import React from "react";
import { Stack, Alert } from "@mui/material";
import PersonForm from "../components/PersonFormComponent.tsx";
import { usePeople } from "../contexts/PeopleContextProvider.tsx";

export default function FormPage() {
  const { addPerson } = usePeople();

  return (
    <Stack spacing={2}>
      <Alert severity="info">
        Ajoute une personne via le formulaire, puis consulte le tableau pour éditer/supprimer.
      </Alert>
      <PersonForm onSubmit={addPerson} submitLabel="Ajouter" />
    </Stack>
  );
}
