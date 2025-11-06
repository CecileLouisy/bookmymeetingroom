import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import AjouterSalle from "./AjouterSalle";

describe("Ouverture de la modale AjouterSalle", () => {
  test("la modale s'affiche lorsqu'on change open à true", () => {   

    render(<AjouterSalle open={true} onClose={jest.fn()} />);

    expect(screen.getByText(/Ajouter une salle/i)).toBeInTheDocument();
  });
});

describe("Ajout d'une salle dans la base JSON", () => {
  test("envoie un POST avec les infos nomSalle et capaciteSalle", async () => {
    // On créé une salle test
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () =>
          Promise.resolve({
            idSalle: 99,
            nomSalle: "La salle sur demande",
            capaciteSalle: 1200,
          }),
      })
    );

    render(<AjouterSalle open={true} onClose={jest.fn()} />);

    // On remplit le formulaire
    fireEvent.change(screen.getByLabelText(/Nom de la salle/i), {
      target: { value: "La salle sur demande" },
    });
    fireEvent.change(screen.getByLabelText(/Capacité/i), {
      target: { value: "1200" },
    });

    // On valide
    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));
    
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3001/salles",
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nomSalle: "La salle sur demande",
            capaciteSalle: 1200,
          }),
        })
      );
    });

    // Nettoyage
    global.fetch.mockClear();
  });
});

describe("Validation du formulaire", () => {
  test("n'envoie rien si les champs sont vides", async () => {
    global.fetch = jest.fn();

    render(<AjouterSalle open={true} onClose={jest.fn()} />);

    // Envoi formulaire vide
    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });
});

describe("Validation de la capacité", () => {
  test("bloque l'envoi si la capacité est inférieure à 1", async () => {
    global.fetch = jest.fn();

    render(<AjouterSalle open={true} onClose={jest.fn()} />);

    fireEvent.change(screen.getByLabelText(/Nom de la salle/i), {
      target: { value: "Salle des négatifs" },
    });
    fireEvent.change(screen.getByLabelText(/Capacité/i), {
      target: { value: "0" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).not.toHaveBeenCalled();
      expect(
        screen.getByText(/La capacité doit être au moins de 1/i)
      ).toBeInTheDocument();
    });
  });
});

describe("Toast de confirmation", () => {
  test("affiche le message de succès après ajout", async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () =>
          Promise.resolve({
            idSalle: 123,
            nomSalle: "La salle de Bob",
            capaciteSalle: 50,
          }),
      })
    );

    render(<AjouterSalle open={true} onClose={jest.fn()} />);

    fireEvent.change(screen.getByLabelText(/Nom de la salle/i), {
      target: { value: "La salle de Bob" },
    });
    fireEvent.change(screen.getByLabelText(/Capacité/i), {
      target: { value: "50" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    expect(await screen.findByText(/Salle créée avec succès/i)).toBeInTheDocument();
  });
});



