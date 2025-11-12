import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import ReserverSalle from "./ReserverSalle";

const salleMock = {
  idSalle: "a143",
  nomSalle: "Salle du gueuleton",
  capaciteSalle: 10,
};

// Ouverture modale
describe("Ouverture de la modale ReserverSalle", () => {
  test("affiche la modale lorsqu'on change open à true", () => {
    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);
    expect(screen.getByText(/Réserver une salle/i)).toBeInTheDocument();
    expect(screen.getByText(/Salle du gueuleton - 10 personnes maximum/i)).toBeInTheDocument();
  });
});

// Validation du formulaire
describe("Validation du formulaire", () => {
  test("n'envoie rien si les champs sont vides", async () => {
    global.fetch = jest.fn();
    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  test("bloque la réservation si nbPersonnes > capacité", async () => {
    global.fetch = jest.fn();

    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "15" },
    });
    fireEvent.change(screen.getByLabelText(/Date de début/i), {
      target: { value: "2025-10-21T09:00" },
    });
    fireEvent.change(screen.getByLabelText(/Date de fin/i), {
      target: { value: "2025-10-21T11:00" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).not.toHaveBeenCalled();
      expect(
        screen.getByText(/Le nombre de personnes dépasse la capacité de la salle/i)
      ).toBeInTheDocument();
    });
  });

  test("bloque la réservation si la date de début est antérieure à maintenant", async () => {
    global.fetch = jest.fn();

    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);

    const now = new Date();
    const pastDate = new Date(now.getTime() - 60 * 60 * 1000).toISOString().slice(0, 16);
    const futureDate = new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString().slice(0, 16);

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByLabelText(/Date de début/i), {
      target: { value: pastDate },
    });
    fireEvent.change(screen.getByLabelText(/Date de fin/i), {
      target: { value: futureDate },
    });

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).not.toHaveBeenCalled();
      expect(screen.getByText(/La date de début ne peut pas être antérieure à maintenant/i))
        .toBeInTheDocument();
    });
  });

  test("bloque la réservation si la date de fin est avant la date de début", async () => {
    global.fetch = jest.fn();

    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByLabelText(/Date de début/i), {
      target: { value: "2025-10-21T11:00" },
    });
    fireEvent.change(screen.getByLabelText(/Date de fin/i), {
      target: { value: "2025-10-21T09:00" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).not.toHaveBeenCalled();
      expect(screen.getByText(/La date de fin doit être postérieure à la date de début/i))
        .toBeInTheDocument();
    });
  });
});

// Envoi POST valide
describe("Envoi de la réservation", () => {
  test("envoie un POST valide avec les bonnes données", async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true }));

    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "8" },
    });
    fireEvent.change(screen.getByLabelText(/Date de début/i), {
      target: { value: "2025-10-21T09:00" },
    });
    fireEvent.change(screen.getByLabelText(/Date de fin/i), {
      target: { value: "2025-10-21T11:00" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3001/reservations",
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nbPersonnes: 8,
            dateDebut: "2025-10-21T09:00",
            dateFin: "2025-10-21T11:00",
            idSalle: salleMock.idSalle,
          }),
        })
      );
    });
  });
});

// Toast
describe("Toast de confirmation", () => {
  test("affiche le message de succès après réservation", async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true }));

    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByLabelText(/Date de début/i), {
      target: { value: "2025-10-21T09:00" },
    });
    fireEvent.change(screen.getByLabelText(/Date de fin/i), {
      target: { value: "2025-10-21T11:00" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    expect(
      await screen.findByText(/Réservation créée avec succès/i)
    ).toBeInTheDocument();
  });
});
