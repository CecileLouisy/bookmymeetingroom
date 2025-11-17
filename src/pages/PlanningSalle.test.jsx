import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import PlanningSalle from "./PlanningSalle";

afterEach(() => {
  jest.resetAllMocks();
});


// Rendre la page avec la bonne URL
const renderWithRouter = () => {
  return render(
    <MemoryRouter initialEntries={["/planningSalle/a143"]}>
      <Routes>
        <Route path="/planningSalle/:idSalle" element={<PlanningSalle />} />
      </Routes>
    </MemoryRouter>
  );
};

describe("PlanningSalle", () => {
  test("charge la salle et ses réservations et affiche le titre", async () => {
    global.fetch = jest
      .fn()
      // Appel de la salle
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: "a143",
          nomSalle: "Salle du gueuleton",
          capaciteSalle: 10,
        }),
      })
      // Appel des réservations pour cette salle
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

    renderWithRouter();

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:3001/salles/a143"
    );
    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:3001/reservations?idSalle=a143"
    );

    expect(
      screen.getByText(/Planning de la salle Salle du gueuleton/i)
    ).toBeInTheDocument();
  });

  test("affiche un message lorsqu'il n'y a aucune réservation", async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: "a143",
          nomSalle: "Salle du gueuleton",
          capaciteSalle: 10,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

    renderWithRouter();

    await waitFor(() => {
      expect(
        screen.getByText(/Aucune réservation pour cette salle/i)
      ).toBeInTheDocument();
    });
  });

    test("affiche les réservations dans l'agenda avec le nombre de personnes", async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: "a143",
          nomSalle: "Salle du gueuleton",
          capaciteSalle: 10,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            id: "r1",
            idSalle: "a143",
            nbPersonnes: 5,
            dateDebut: "2099-10-21T09:00",
            dateFin: "2099-10-21T11:00",
          },
        ],
      });

    renderWithRouter();

    // créneau affiché
    await waitFor(() => {
      expect(screen.getByTestId("reservation-r1")).toBeInTheDocument();
    });

    // nb personnes
    expect(screen.getByText(/5 personnes/i)).toBeInTheDocument();

  });

});
