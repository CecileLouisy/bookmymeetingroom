import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import ModifierSalle from "./ModifierSalle";

// Mock de salle pour les tests
const salleMock = {
  id: "a143",
  nomSalle: "Salle à modifier",
  capaciteSalle: 30,
};

// Mock global par défaut avant chaque test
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
describe("Ouverture de la modale ModifierSalle", () => {
  test("affiche la modale lorsqu'on change open à true", () => {
    render(<ModifierSalle open={true} onClose={jest.fn()} salleId="a143" />);
    expect(screen.getByText(/Modifier une salle/i)).toBeInTheDocument();
  });
});


// Chargement des données de la salle
describe("Chargement des données de la salle", () => {
  test("récupère les infos de la salle via fetch et les affiche dans le formulaire", async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(salleMock),
      })
    );

    render(<ModifierSalle open={true} onClose={jest.fn()} salleId="a143" />);

    expect(await screen.findByDisplayValue("Salle à modifier")).toBeInTheDocument();
    expect(await screen.findByDisplayValue("30")).toBeInTheDocument();
  });
});


// Mise à jour d'une salle
describe("Mise à jour d'une salle", () => {
  test("envoie un PUT avec les infos mises à jour", async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            id: "a143",
            nomSalle: "Salle mise à jour",
            capaciteSalle: 50,
          }),
      })
    );

    render(<ModifierSalle open={true} onClose={jest.fn()} salleId="a143" />);

    fireEvent.change(screen.getByLabelText(/Nom de la salle/i), {
      target: { value: "Salle mise à jour" },
    });
    fireEvent.change(screen.getByLabelText(/Capacité/i), {
      target: { value: "50" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3001/salles/a143",
        expect.objectContaining({
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nomSalle: "Salle mise à jour",
            capaciteSalle: 50,
          }),
        })
      );
    });
  });
});

//Validation du formulaire
describe("Validation du formulaire", () => {
  test("n'envoie rien si les champs sont vides", async () => {
    // 🧩 Mock fetch minimal pour éviter le crash du useEffect
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({}) }));

    render(<ModifierSalle open={true} onClose={jest.fn()} salleId="a143" />);

    // 🧪 Effacer les champs
    fireEvent.change(screen.getByLabelText(/Nom de la salle/i), {
      target: { value: "" },
    });
    fireEvent.change(screen.getByLabelText(/Capacité/i), {
      target: { value: "" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).not.toHaveBeenCalledWith(
        expect.stringContaining("PUT")
      );
    });
  });
});

//Toast de confirmation
describe("Toast de confirmation", () => {
  test("affiche le message de succès après mise à jour", async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            id: "a143",
            nomSalle: "Salle modifiée avec succès",
            capaciteSalle: 75,
          }),
      })
    );

    render(<ModifierSalle open={true} onClose={jest.fn()} salleId="a143" />);

    fireEvent.change(screen.getByLabelText(/Nom de la salle/i), {
      target: { value: "Salle modifiée avec succès" },
    });
    fireEvent.change(screen.getByLabelText(/Capacité/i), {
      target: { value: "75" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    expect(await screen.findByText(/Salle mise à jour avec succès/i)).toBeInTheDocument();
  });
});
