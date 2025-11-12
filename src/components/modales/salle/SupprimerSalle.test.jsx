import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import SupprimerSalle from "./SupprimerSalle";

// Salle fictive
const salleMock = { id: "a143", nomSalle: "Salle à supprimer" };

beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({}),
    })
  );
});

afterEach(() => {
  global.fetch.mockClear();
});

// Ouverture de la modale
describe("Ouverture de la modale SupprimerSalle", () => {
  test("affiche le message de confirmation lorsque open = true", () => {
    render(<SupprimerSalle open={true} onClose={jest.fn()} salleId="a143" />);
    expect(screen.getByText(/Voulez-vous vraiment supprimer cette salle/i)).toBeInTheDocument();
  });
});

// Suppression d'une salle
describe("Suppression d'une salle", () => {
  test("envoie un DELETE sur le bon endpoint", async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true }));

    render(<SupprimerSalle open={true} onClose={jest.fn()} salleId={salleMock.id} />);

    fireEvent.click(screen.getByRole("button", { name: /Confirmer/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        `http://localhost:3001/salles/${salleMock.id}`,
        expect.objectContaining({ method: "DELETE" })
      );
    });
  });
});

// Annulation
describe("Annulation de la suppression", () => {
  test("ne déclenche pas de requête DELETE quand on clique sur Annuler", async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true }));

    render(<SupprimerSalle open={true} onClose={jest.fn()} salleId={salleMock.id} />);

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

    render(<SupprimerSalle open={true} onClose={jest.fn()} salleId={salleMock.id} />);

    fireEvent.click(screen.getByRole("button", { name: /Confirmer/i }));

    expect(await screen.findByText(/Salle supprimée avec succès/i)).toBeInTheDocument();
  });
});
