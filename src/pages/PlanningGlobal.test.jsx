import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import PlanningGlobal from "./PlanningGlobal";

// Mock de react-router-dom (pour Link)
jest.mock("react-router-dom", () => {
  const actual = jest.requireActual("react-router-dom");
  return {
    ...actual,
    Link: ({ children, to }) => <a href={to}>{children}</a>,
  };
});

// On mock les modales pour ne tester ici que le planning
jest.mock("../components/modales/reservation/ModifierReservation", () => () => (
  <div data-testid="modifier-reservation-modal" />
));
jest.mock("../components/modales/reservation/SupprimerReservation", () => () => (
  <div data-testid="supprimer-reservation-modal" />
));

const sallesMock = [
  { id: "s1", nomSalle: "Salle P1", capaciteSalle: 10 },
  { id: "s2", nomSalle: "Salle P2", capaciteSalle: 8 },
];

const reservationsMock = [
  {
    id: "r1",
    idSalle: "s1",
    nbPersonnes: 5,
    dateDebut: "2099-10-21T09:00",
    dateFin: "2099-10-21T11:00",
  },
  {
    id: "r2",
    idSalle: "s2",
    nbPersonnes: 3,
    dateDebut: "2099-10-21T13:00",
    dateFin: "2099-10-21T15:00",
  },
];

afterEach(() => {
  jest.clearAllMocks();
});

describe("PlanningGlobal - chargement des salles et réservations", () => {
  test("effectue deux appels fetch : salles puis réservations", async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => sallesMock,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => reservationsMock,
      });

    render(
      <PlanningGlobal initialDate={new Date("2099-10-21T00:00:00")} />
    );

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));

    expect(global.fetch).toHaveBeenNthCalledWith(
      1,
      "http://localhost:3001/salles"
    );
    expect(global.fetch).toHaveBeenNthCalledWith(
      2,
      "http://localhost:3001/reservations"
    );
  });
});

describe("PlanningGlobal - affichage du planning", () => {
  test("affiche les salles à gauche et les créneaux avec nbPersonnes", async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => sallesMock,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => reservationsMock,
      });

    render(
      <PlanningGlobal initialDate={new Date("2099-10-21T00:00:00")} />
    );

    await waitFor(() =>
      expect(global.fetch).toHaveBeenCalledTimes(2)
    );

    // Titre
    expect(
      screen.getByText(/Planning des salles/i)
    ).toBeInTheDocument();

    // Salles
    expect(screen.getByText("Salle P1")).toBeInTheDocument();
    expect(screen.getByText("Salle P2")).toBeInTheDocument();

    // Créneaux
    expect(
      screen.getByTestId("global-reservation-r1")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("global-reservation-r2")
    ).toBeInTheDocument();

    expect(screen.getByText("5 personnes")).toBeInTheDocument();
    expect(screen.getByText("3 personnes")).toBeInTheDocument();
    
  });
});

describe("PlanningGlobal - états de chargement et d'erreur", () => {
  test("affiche un message de chargement avant que les données ne soient disponibles", async () => {
    global.fetch = jest.fn(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                ok: true,
                json: async () => [],
              }),
            10
          )
        )
    );

    render(<PlanningGlobal />);

    expect(
      screen.getByText(/Chargement du planning global/i)
    ).toBeInTheDocument();

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
  });

  test("affiche un message d'erreur si une requête échoue", async () => {
    global.fetch = jest
      .fn()
      .mockRejectedValueOnce(new Error("fail"));

    render(<PlanningGlobal />);

    await waitFor(() =>
      expect(
        screen.getByText(/Impossible de charger le planning global/i)
      ).toBeInTheDocument()
    );
  });
});
