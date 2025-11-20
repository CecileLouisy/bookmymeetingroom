import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import NosSalles from "./NosSalles";

const mockSalles = [
  { idSalle: 1, nomSalle: "Salle de test 1", capaciteSalle: 5 },
  { idSalle: 2, nomSalle: "Salle de test 2", capaciteSalle: 20 },
];

beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      json: () => Promise.resolve(mockSalles),
    })
  );
});

afterEach(() => {
  jest.clearAllMocks();
});

const renderWithRouter = () => {
  return render(
    <MemoryRouter>
      <NosSalles />
    </MemoryRouter>
  );
};

describe("Affichage des noms des salles", () => {
  test("chaque salle affiche son nom correctement", async () => {
    renderWithRouter();

    for (const salle of mockSalles) {
      expect(await screen.findByText(salle.nomSalle)).toBeInTheDocument();
    }
  });
});

describe("Affichage des capacités des salles", () => {
  test("chaque salle affiche sa capacité correctement", async () => {
    renderWithRouter();

    for (const salle of mockSalles) {
      const regex = new RegExp(
        `Capacité\\s*:\\s*${salle.capaciteSalle}\\s*personnes`,
        "i"
      );
      expect(await screen.findByText(regex)).toBeInTheDocument();
    }
  });
});
