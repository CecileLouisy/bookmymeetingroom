import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import SupprimerReservation from "./SupprimerReservation";

const reservationMock = {
  id: "r1",
};

beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({}),
    })
  );
});

afterEach(() => {
  jest.clearAllMocks();
});

describe("Ouverture de la modale SupprimerReservation", () => {
  test("affiche le message de confirmation lorsque open = true", () => {
    render(
      <SupprimerReservation
        open={true}
        onClose={jest.fn()}
        reservationId={reservationMock.id}
      />
    );

    expect(
      screen.getByText(/Voulez-vous vraiment supprimer cette réservation/i)
    ).toBeInTheDocument();
  });
});

describe("Suppression d'une réservation", () => {
  test("envoie un DELETE sur le bon endpoint", async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true }));

    render(
      <SupprimerReservation
        open={true}
        onClose={jest.fn()}
        reservationId={reservationMock.id}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Confirmer/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        `http://localhost:3001/reservations/${reservationMock.id}`,
        expect.objectContaining({ method: "DELETE" })
      );
    });
  });

  test("ne fait rien si reservationId est absent", async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true }));

    render(
      <SupprimerReservation
        open={true}
        onClose={jest.fn()}
        reservationId={null}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Confirmer/i }));

    await waitFor(() => {
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });
});

describe("Annulation de la suppression", () => {
  test("ne déclenche pas de requête DELETE quand on clique sur Annuler", async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true }));

    render(
      <SupprimerReservation
        open={true}
        onClose={jest.fn()}
        reservationId={reservationMock.id}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Annuler/i }));

    await waitFor(() => {
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });
});

// Toast de confirmation
describe("Toast de confirmation", () => {
  test("affiche un message après suppression réussie", async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true }));

    render(
      <SupprimerReservation
        open={true}
        onClose={jest.fn()}
        reservationId={reservationMock.id}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Confirmer/i }));

    expect(
      await screen.findByText(/Réservation supprimée avec succès/i)
    ).toBeInTheDocument();
  });
});
