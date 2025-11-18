import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import ModifierReservation from "./ModifierReservation";
import dayjs from "dayjs";

// Mock du DateTimePicker MUI
jest.mock("@mui/x-date-pickers/DateTimePicker", () => {
  const React = require("react");
  const { TextField } = require("@mui/material");
  const dayjs = require("dayjs");

  const MockDateTimePicker = ({ label, value, onChange, slotProps }) => {
    const disabled = slotProps?.textField?.disabled || false;

    return (
      <div data-testid={slotProps?.textField?.["data-testid"]}>
        <TextField
          label={label}
          value={value ? value.format("YYYY-MM-DDTHH:mm") : ""}
          onChange={(e) => onChange(dayjs(e.target.value))}
          error={slotProps?.textField?.error}
          helperText={slotProps?.textField?.helperText}
          disabled={disabled}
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

const reservationMock = {
  id: "r1",
  idSalle: "a143",
  nbPersonnes: 5,
  dateDebut: "2099-10-21T09:00",
  dateFin: "2099-10-21T11:00",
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
describe("Ouverture de la modale ModifierReservation", () => {
  test("affiche la modale et pré-remplit les champs", async () => {
    render(
      <ModifierReservation
        open={true}
        onClose={jest.fn()}
        salle={salleMock}
        reservation={reservationMock}
      />
    );

    expect(screen.getByText(/Modifier la réservation/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Salle du gueuleton - 10 personnes maximum/i)
    ).toBeInTheDocument();

    // nbPersonnes pré-rempli
    const nbInput = screen.getByLabelText(/Nombre de personnes/i);
    expect(nbInput).toHaveValue(5);

    // dates préremplies
    const debutInput = screen
      .getByTestId("date-debut-picker")
      .querySelector("input");
    const finInput = screen
      .getByTestId("date-fin-picker")
      .querySelector("input");

    expect(debutInput.value).toBe("2099-10-21T09:00");
    expect(finInput.value).toBe("2099-10-21T11:00");

    // le useEffect a dû faire un GET des réservations
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));
    expect(global.fetch).toHaveBeenCalledWith(
      `http://localhost:3001/reservations?idSalle=${salleMock.id}`
    );
  });
});

// Validation du formulaire
describe("Validation du formulaire de modification", () => {
  test("n'envoie pas de mise à jour si le nombre de personnes est vide", async () => {
    render(
      <ModifierReservation
        open={true}
        onClose={jest.fn()}
        salle={salleMock}
        reservation={reservationMock}
      />
    );

    // GET des réservations
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

    // on vide le champ
    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      // uniquement le GET initial, pas de PUT
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });

  test("bloque la modification si nbPersonnes > capacité", async () => {
    render(
      <ModifierReservation
        open={true}
        onClose={jest.fn()}
        salle={salleMock}
        reservation={reservationMock}
      />
    );

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "15" },
    });
    changePickerValue("date-debut-picker", "2099-10-21T09:00");
    changePickerValue("date-fin-picker", "2099-10-21T11:00");

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      // uniquement le GET
      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(
        screen.getByText(/Le nombre dépasse la capacité de la salle/i)
      ).toBeInTheDocument();
    });
  });

  test("bloque la modification si la date de début est antérieure à maintenant pour une réservation future", async () => {
    render(
      <ModifierReservation
        open={true}
        onClose={jest.fn()}
        salle={salleMock}
        reservation={reservationMock}
      />
    );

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

  test("bloque la modification si la date de fin est avant la date de début", async () => {
    render(
      <ModifierReservation
        open={true}
        onClose={jest.fn()}
        salle={salleMock}
        reservation={reservationMock}
      />
    );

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

describe("Conflits de réservation lors de la modification", () => {
  test("bloque si la salle est déjà réservée sur un créneau qui se chevauche (autre réservation)", async () => {
    // GET renvoie la réservation courante + une autre qui chevauche
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          { ...reservationMock }, // même id -> doit être ignorée dans le conflit
          {
            id: "r2",
            idSalle: "a143",
            dateDebut: "2099-10-21T10:00",
            dateFin: "2099-10-21T12:00",
          },
        ],
      });

    render(
      <ModifierReservation
        open={true}
        onClose={jest.fn()}
        salle={salleMock}
        reservation={reservationMock}
      />
    );

    // attendre le GET initial
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "5" },
    });
    changePickerValue("date-debut-picker", "2099-10-21T10:00");
    changePickerValue("date-fin-picker", "2099-10-21T12:00");

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      // toujours 1 seul appel (GET), pas de PUT
      expect(global.fetch).toHaveBeenCalledTimes(1);

      const erreurs = screen.getAllByText(
        /Ce créneau est déjà réservé pour cette salle/i
      );
      expect(erreurs.length).toBeGreaterThanOrEqual(1);
    });
  });
});

// 🆕 Cas spécifique : réservation déjà commencée
describe("Modification d'une réservation déjà commencée", () => {
  test("ne permet de modifier que la date de fin (nbPersonnes et date de début figés)", async () => {
    const now = new Date();
    const startedDebut = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
    const futureFin = new Date(now.getTime() + 60 * 60 * 1000).toISOString();

    const reservationStarted = {
      ...reservationMock,
      dateDebut: startedDebut,
      dateFin: futureFin,
      nbPersonnes: 5,
    };

    global.fetch = jest
      .fn()
      // GET
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      })
      // PUT
      .mockResolvedValueOnce({ ok: true });

    render(
      <ModifierReservation
        open={true}
        onClose={jest.fn()}
        salle={salleMock}
        reservation={reservationStarted}
      />
    );

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

    const nbInput = screen.getByLabelText(/Nombre de personnes/i);
    expect(nbInput).toBeDisabled();

    const debutInput = screen
      .getByTestId("date-debut-picker")
      .querySelector("input");
    expect(debutInput).toBeDisabled();

    // On essaie de changer nbPersonnes (devrait être ignoré)
    fireEvent.change(nbInput, { target: { value: "9" } });

    // On change uniquement la date de fin
    const newEnd = new Date(now.getTime() + 2 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 16);
    changePickerValue("date-fin-picker", newEnd);

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    const [url, options] = global.fetch.mock.calls[1];
    expect(url).toBe(
      `http://localhost:3001/reservations/${reservationStarted.id}`
    );
    const body = JSON.parse(options.body);

    // nbPersonnes et dateDebut ne doivent pas avoir changé
    expect(body.nbPersonnes).toBe(5);
    expect(body.dateDebut).toBe(reservationStarted.dateDebut);
  });

  test("n'affiche pas d'erreur 'date antérieure à maintenant' pour une réservation déjà commencée", async () => {
    const now = new Date();
    const startedDebut = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
    const futureFin = new Date(now.getTime() + 60 * 60 * 1000).toISOString();

    const reservationStarted = {
      ...reservationMock,
      dateDebut: startedDebut,
      dateFin: futureFin,
      nbPersonnes: 5,
    };

    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      })
      .mockResolvedValueOnce({ ok: true });

    render(
      <ModifierReservation
        open={true}
        onClose={jest.fn()}
        salle={salleMock}
        reservation={reservationStarted}
      />
    );

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

    // On ne change rien, on valide
    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      // Pas de message "La date ne peut pas être antérieure à maintenant"
      const errorMsg = screen.queryByText(
        /La date ne peut pas être antérieure à maintenant/i
      );
      expect(errorMsg).toBeNull();
    });
  });
});

// Envoi PUT valide
describe("Envoi de la mise à jour de réservation", () => {
  test("envoie un PUT valide avec les bonnes données pour une réservation future", async () => {
    global.fetch = jest
      .fn()
      // GET des réservations existantes
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      })
      // PUT de mise à jour
      .mockResolvedValueOnce({ ok: true });

    const onCloseMock = jest.fn();

    render(
      <ModifierReservation
        open={true}
        onClose={onCloseMock}
        salle={salleMock}
        reservation={reservationMock}
      />
    );

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "8" },
    });
    changePickerValue("date-debut-picker", "2099-10-21T09:30");
    changePickerValue("date-fin-picker", "2099-10-21T11:30");

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);

      const [url, options] = global.fetch.mock.calls[1];

      expect(url).toBe(
        `http://localhost:3001/reservations/${reservationMock.id}`
      );
      expect(options.method).toBe("PUT");
      expect(options.headers["Content-Type"]).toBe("application/json");

      const body = JSON.parse(options.body);
      expect(body.nbPersonnes).toBe(8);
      expect(body.idSalle).toBe(salleMock.id);
      expect(body.dateDebut).toBeDefined();
      expect(body.dateFin).toBeDefined();
    });

    // onClose doit être appelé après succès
    expect(onCloseMock).toHaveBeenCalled();
  });
});

// Toast
describe("Toast de confirmation de modification", () => {
  test("affiche le message de succès après mise à jour", async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      }) // GET
      .mockResolvedValueOnce({ ok: true }); // PUT

    render(
      <ModifierReservation
        open={true}
        onClose={jest.fn()}
        salle={salleMock}
        reservation={reservationMock}
      />
    );

    fireEvent.change(screen.getByLabelText(/Nombre de personnes/i), {
      target: { value: "6" },
    });
    changePickerValue("date-debut-picker", "2099-10-21T09:00");
    changePickerValue("date-fin-picker", "2099-10-21T11:00");

    fireEvent.click(screen.getByRole("button", { name: /Valider/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Réservation mise à jour avec succès/i)
      ).toBeInTheDocument();
    });
  });
});
