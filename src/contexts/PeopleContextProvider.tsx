// @ts-ignore

import { createContext, useContext, useMemo, useState } from "react";

const PeopleContext = createContext(null);

function uid(seed?: number) {
  if (crypto.randomUUID) return crypto.randomUUID();

  // Fallback robuste : évite les collisions de Date.now() dans une boucle
  const suffix = typeof seed === "number" ? seed : Math.floor(Math.random() * 1e9);
  return `${Date.now()}-${suffix}`;
}

const FIRST_NAMES = [
  "Camille", "Lucas", "Léa", "Hugo", "Emma", "Louis", "Chloé", "Jules", "Manon", "Nathan",
  "Inès", "Gabriel", "Sarah", "Arthur", "Zoé", "Tom", "Lina", "Raphaël", "Louise", "Adam",
];

const LAST_NAMES = [
  "Martin", "Bernard", "Thomas", "Petit", "Robert", "Richard", "Durand", "Dubois", "Moreau", "Laurent",
  "Simon", "Michel", "Lefebvre", "Leroy", "Roux", "David", "Bertrand", "Morel", "Fournier", "Girard",
];

const STREET_TYPES = ["rue", "avenue", "boulevard", "impasse", "place", "allée"];
const STREET_NAMES = [
  "de la Paix", "Victor Hugo", "de la République", "Jean Jaurès", "des Lilas",
  "du Général de Gaulle", "de la Gare", "du Moulin", "des Écoles", "Pasteur",
];

const CITIES = [
  { name: "Paris", zip: "75002", lat: 48.8566, lng: 2.3522 },
  { name: "Lyon", zip: "69002", lat: 45.764, lng: 4.8357 },
  { name: "Marseille", zip: "13002", lat: 43.2965, lng: 5.3698 },
  { name: "Toulouse", zip: "31000", lat: 43.6047, lng: 1.4442 },
  { name: "Nantes", zip: "44000", lat: 47.2184, lng: -1.5536 },
  { name: "Bordeaux", zip: "33000", lat: 44.8378, lng: -0.5792 },
  { name: "Lille", zip: "59000", lat: 50.6292, lng: 3.0573 },
];

const GENRES = ["H", "F", "A"] as const;

function pick<T>(arr: readonly T[], i: number) {
  return arr[i % arr.length];
}

function jitter(base: number, amount: number, i: number) {
  // petit décalage stable (pas besoin d’un RNG)
  const t = ((i * 9301 + 49297) % 233280) / 233280; // pseudo-aléatoire déterministe [0..1[
  return base + (t * 2 - 1) * amount;
}

function generatePeople(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const firstName = pick(FIRST_NAMES, i);
    const lastName = pick(LAST_NAMES, i * 3);
    const streetType = pick(STREET_TYPES, i * 5);
    const streetName = pick(STREET_NAMES, i * 7);
    const streetNumber = (i % 180) + 1;

    const city = pick(CITIES, i * 11);
    const genre = pick(GENRES, i * 13);

    const age = 18 + (i % 63);
    const lat = jitter(city.lat, 0.03, i); // ~ quelques km
    const lng = jitter(city.lng, 0.05, i + 42);

    return {
      id: uid(i),
      nom: lastName,
      prenom: firstName,
      age,
      adresse: `${streetNumber} ${streetType} ${streetName} ${city.zip} ${city.name}`,
      genre,
      gps: { lat, lng },
    };
  });
}

export function PeopleProvider({ children }) {
  const [people, setPeople] = useState(() => generatePeople(1000));

  const addPerson = (person) => {
    setPeople((prev) => [...prev, { ...person, id: uid(prev.length) }]);
  };

  const updatePerson = (id, patch) => {
    setPeople((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const deletePerson = (id) => {
    setPeople((prev) => prev.filter((p) => p.id !== id));
  };

  const deleteMany = (ids) => {
    const idSet = new Set(ids);
    setPeople((prev) => prev.filter((p) => !idSet.has(p.id)));
  };

  const value = useMemo(
      () => ({ people, addPerson, updatePerson, deletePerson, deleteMany }),
      [people]
  );
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-expect-error
  return <PeopleContext.Provider value={value}>{children}</PeopleContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePeople() {
  const ctx = useContext(PeopleContext);
  if (!ctx) throw new Error("usePeople must be used within PeopleProvider");
  return ctx;
}