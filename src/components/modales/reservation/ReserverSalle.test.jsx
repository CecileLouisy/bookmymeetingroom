import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import ReserverSalle from "./ReserverSalle";
import dayjs from "dayjs";

// Mock du DateTimePicker MUI
jest.mock("@mui/x-date-pickers/DateTimePicker", () => {
  const React = require("react");
  const { TextField } = require("@mui/material");
  const dayjs = require("dayjs");

  const MockDateTimePicker = ({ label, value, onChange, slotProps }) => {
    return (
      <div data-testid={slotProps?.textField?.["data-testid"]}>
        <TextField
          label={label}
          value={value ? value.format("YYYY-MM-DDTHH:mm") : ""}
          onChange={(e) => onChange(dayjs(e.target.value))}
          error={slotProps?.textField?.error}
          helperText={slotProps?.textField?.helperText}
        />
      </div>
    );
  };

  return {
    __esModule: true,
    default: MockDateTimePicker,
    DateTimePicker: MockDateTimePicker,
  };
});

const salleMock = {
  id: "a143",
  nomSalle: "Salle du gueuleton",
  capaciteSalle: 10,
};

// ciblage des pickers via data-testid
const changePickerValue = (testId, value) => {
  const picker = screen.getByTestId(testId);
  const input = picker.querySelector("input");
  fireEvent.change(input, { target: { value } });
};

// mock global de fetch par défaut pour tous les tests
beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: async () => [],
    })
  );
});

afterEach(() => {
  jest.clearAllMocks();
});

// Ouverture modale
describe("Ouverture de la modale ReserverSalle", () => {
  test("affiche la modale lorsqu'on change open à true", async () => {
    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);

    expect(screen.getByText(/Réserver une salle/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Salle du gueuleton - 10 personnes maximum/i)
    ).toBeInTheDocument();

    // le useEffect a dû faire un GET des réservations
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));
    expect(global.fetch).toHaveBeenCalledWith(
      `http://localhost:3001/reservations?idSalle=${salleMock.id}`
    );
  });
});

// Validation du formulaire
describe("Validation du formulaire", () => {
  test("n'envoie rien si les champs sont vides", async () => {
    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);

   // GET des réservations
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });

  test("bloque la réservation si nbPersonnes > capacité", async () => {
    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "15" },
    });
    changePickerValue("date-debut-picker", "2099-10-21T09:00");
    changePickerValue("date-fin-picker", "2099-10-21T11:00");

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(
        screen.getByText(/Le nombre dépasse la capacité de la salle/i)
      ).toBeInTheDocument();
    });
  });

  test("bloque la réservation si la date de début est antérieure à maintenant", async () => {
    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);

    const now = new Date();
    const pastDate = new Date(now.getTime() - 60 * 60 * 1000)
      .toISOString()
      .slice(0, 16);
    const futureDate = new Date(now.getTime() + 2 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 16);

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "5" },
    });
    changePickerValue("date-debut-picker", pastDate);
    changePickerValue("date-fin-picker", futureDate);

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1); // GET
      expect(
        screen.getByText(/La date ne peut pas être antérieure à maintenant/i)
      ).toBeInTheDocument();
    });
  });

  test("bloque la réservation si la date de fin est avant la date de début", async () => {
    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "5" },
    });

    changePickerValue("date-debut-picker", "2099-10-21T11:00");
    changePickerValue("date-fin-picker", "2099-10-21T09:00");

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1); 
      expect(
        screen.getByText(/La fin doit être après le début/i)
      ).toBeInTheDocument();
    });
  });
});

describe("Conflits de réservation", () => {
  test("bloque si la salle est déjà réservée sur un créneau qui se chevauche", async () => {
    // on remplace le mock global pour ce test
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            id: "r1",
            idSalle: "a143",
            dateDebut: "2099-10-21T09:00",
            dateFin: "2099-10-21T11:00",
          },
        ],
      }) // GET
      .mockResolvedValueOnce({ ok: true }); 

    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);

    // attendre le GET initial
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "5" },
    });
    changePickerValue("date-debut-picker", "2099-10-21T10:00");
    changePickerValue("date-fin-picker", "2099-10-21T12:00");

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);

      const erreurs = screen.getAllByText(
        /Ce créneau est déjà réservé pour cette salle/i
      );
      // Affichage du message d'erreur
      expect(erreurs.length).toBeGreaterThanOrEqual(1);
    });
  });
});


// Envoi POST valide
describe("Envoi de la réservation", () => {
  test("envoie un POST valide avec les bonnes données", async () => {
    global.fetch = jest
      .fn()
      // GET des réservations existantes
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      })
      // POST de création
      .mockResolvedValueOnce({ ok: true });

    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "8" },
    });
    changePickerValue("date-debut-picker", "2099-10-21T09:00");
    changePickerValue("date-fin-picker", "2099-10-21T11:00");

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);

      const [url, options] = global.fetch.mock.calls[1];

      expect(url).toBe("http://localhost:3001/reservations");
      expect(options.method).toBe("POST");
      expect(options.headers["Content-Type"]).toBe("application/json");

      const body = JSON.parse(options.body);
      expect(body.nbPersonnes).toBe(8);
      expect(body.idSalle).toBe(salleMock.id);
      expect(body.dateDebut).toBeDefined();
      expect(body.dateFin).toBeDefined();
    });
  });
});

// Toast
describe("Toast de confirmation", () => {
  test("affiche le message de succès après réservation", async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      }) // GET
      .mockResolvedValueOnce({ ok: true }); // POST

    render(<ReserverSalle open={true} onClose={jest.fn()} salle={salleMock} />);

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "5" },
    });
    changePickerValue("date-debut-picker", "2099-10-21T09:00");
    changePickerValue("date-fin-picker", "2099-10-21T11:00");

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Réservation créée avec succès/i)
      ).toBeInTheDocument();
    });
  });
});
