import React from "react";
import PeopleTable from "../components/PeopleTableComponent.tsx";
import { usePeople } from "../contexts/PeopleContextProvider.tsx";

export default function ListPage() {
  const { people, deletePerson, deleteMany, updatePerson } = usePeople();

  return (
    <PeopleTable
      people={people}
      onDelete={deletePerson}
      onDeleteMany={deleteMany}
      onUpdate={updatePerson}
    />
  );
}
