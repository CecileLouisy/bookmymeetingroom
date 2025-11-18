import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Snackbar,
  Alert,
  Typography,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import dayjs from "dayjs";
import "dayjs/locale/fr";

dayjs.locale("fr");

export default function ModifierReservation({ open, onClose, salle, reservation }) {
  const [nbPersonnes, setNbPersonnes] = useState("");
  const [dateDebut, setDateDebut] = useState(dayjs());
  const [dateFin, setDateFin] = useState(dayjs().add(1, "hour"));
  const [errors, setErrors] = useState({
    nbPersonnes: false,
    dateDebut: false,
    dateFin: false,
    capacite: false,
    dateInvalide: false,
    ordreDates: false,
    conflit: false,
  });
  const [toastOpen, setToastOpen] = useState(false);
  const [reservationsExistantes, setReservationsExistantes] = useState([]);
  const [hasStarted, setHasStarted] = useState(false);

  // Initialisation du formulaire avec les données de la réservation
  useEffect(() => {
    if (reservation) {
      setNbPersonnes(String(reservation.nbPersonnes ?? ""));
      setDateDebut(
        reservation.dateDebut ? dayjs(reservation.dateDebut) : dayjs()
      );
      setDateFin(
        reservation.dateFin ? dayjs(reservation.dateFin) : dayjs().add(1, "hour")
      );
    }
  }, [reservation, open]);

  // Contrôle si la réservation a déjà commencé
  useEffect(() => {
    if (reservation?.dateDebut) {
      const now = dayjs();
      setHasStarted(dayjs(reservation.dateDebut).isBefore(now));
    } else {
      setHasStarted(false);
    }
  }, [reservation, open]);

  // Charger les réservations existantes de la salle
  useEffect(() => {
    if (open && salle?.id) {
      fetch(`http://localhost:3001/reservations?idSalle=${salle.id}`)
        .then((res) => res.json())
        .then((data) => setReservationsExistantes(data))
        .catch(() => setReservationsExistantes([]));
    }
  }, [open, salle]);

  // Désactiver les heures déjà réservées 
  const shouldDisableTime = (value, view) => {
    if (view !== "minutes" && view !== "hours") return false;
    const selectedDate = dateDebut || dayjs();

    return reservationsExistantes.some((r) => {
      if (reservation && r.id === reservation.id) return false;
      const rDebut = dayjs(r.dateDebut);
      const rFin = dayjs(r.dateFin);
      return (
        selectedDate.isSame(rDebut, "day") &&
        value >= rDebut.hour() &&
        value < rFin.hour()
      );
    });
  };

  // arrondir au quart d'heure
  const roundToNearestQuarterHour = (date) => {
    if (!dayjs(date).isValid()) return dayjs();
    const minutes = dayjs(date).minute();
    const rounded = Math.round(minutes / 15) * 15;
    return dayjs(date).minute(rounded).second(0);
  };

const handleSubmit = async () => {
  if (!reservation) return;

  const now = dayjs();

  const conflit = reservationsExistantes.some((r) => {
    if (reservation && r.id === reservation.id) return false;
    const rDebut = dayjs(r.dateDebut);
    const rFin = dayjs(r.dateFin);
    return dateDebut.isBefore(rFin) && dateFin.isAfter(rDebut);
  });

  const newErrors = {
    nbPersonnes: nbPersonnes === "" || Number(nbPersonnes) < 1,
    dateDebut: !dateDebut,
    dateFin: !dateFin,
    capacite:
      salle &&
      nbPersonnes !== "" &&
      Number(nbPersonnes) > salle.capaciteSalle,
    // si la réservation a déjà commencé, c'est normal si dateDebut < maintenant
    dateInvalide: !hasStarted && dateDebut && dateDebut.isBefore(now),
    ordreDates: dateFin && dateFin.isBefore(dateDebut),
    conflit,
  };

  setErrors(newErrors);
  if (Object.values(newErrors).some(Boolean)) return;

  // Si la réservation a déjà commencé => nbPersonnes non modifiable
  const updatedNbPersonnes = hasStarted
    ? reservation.nbPersonnes
    : Number(nbPersonnes);

  // On bloque la dateDebut si la réservation a déjà commencé
  const newDateDebutIso = hasStarted
    ? reservation.dateDebut
    : dateDebut.toISOString();

  await fetch(`http://localhost:3001/reservations/${reservation.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...reservation,
      nbPersonnes: updatedNbPersonnes,
      dateDebut: newDateDebutIso,           // ✅ prise en compte des modifs pour les créneaux futurs
      dateFin: dateFin.toISOString(),
      idSalle: salle?.id ?? reservation.idSalle,
    }),
  });

  setToastOpen(true);
  onClose();

  setErrors({
    nbPersonnes: false,
    dateDebut: false,
    dateFin: false,
    capacite: false,
    dateInvalide: false,
    ordreDates: false,
    conflit: false,
  });

  setTimeout(() => window.location.reload(), 1000);
};


  // 15min affichage 
  useEffect(() => {
    const observer = new MutationObserver(() => {
      const allLists = document.querySelectorAll('ul[role="listbox"]');

      allLists.forEach((list) => {
        const options = list.querySelectorAll('[role="option"]');
        const texts = Array.from(options).map((el) => el.textContent?.trim());
        const numericValues = texts
          .filter((txt) => /^\d+$/.test(txt))
          .map((txt) => Number(txt));

        const isMinuteColumn =
          numericValues.length > 0 &&
          numericValues.every((v) => v >= 0 && v < 60) &&
          numericValues.some((v) => v >= 45);

        if (isMinuteColumn) {
          options.forEach((el) => {
            const txt = el.textContent?.trim();
            if (!["00", "15", "30", "45"].includes(txt)) {
              el.style.display = "none";
            } else {
              el.style.display = "flex";
            }
          });
        }
      });
    });

    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="xs"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              backgroundColor: "#1e1e1e",
              color: "#E5E7EB",
              border: "1px solid #333",
              borderRadius: 2,
              boxShadow: "0 0 15px rgba(0,0,0,0.7)",
            },
          },
        }}
      >
        <DialogTitle component="div">
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#E5E7EB" }}>
            Modifier la réservation
          </Typography>
          {salle && (
            <Typography variant="subtitle2" sx={{ color: "#aaa", mt: 1 }}>
              {salle.nomSalle
                ? `${salle.nomSalle} - ${salle.capaciteSalle} personnes maximum`
                : `${salle.capaciteSalle} personnes maximum`}
            </Typography>
          )}
        </DialogTitle>

        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            pt: 2,
          }}
        >
          {/* Nombre de personnes */}
          <TextField
            label="Nombre de personnes"
            type="number"
            variant="outlined"
            value={nbPersonnes}
            onChange={(e) => setNbPersonnes(e.target.value)}
            error={errors.nbPersonnes || errors.capacite}
            helperText={
              errors.nbPersonnes
                ? "Le nombre de personnes est requis"
                : errors.capacite
                ? "Le nombre dépasse la capacité de la salle"
                : ""
            }
            disabled={hasStarted} // réunion commencée => nbPersonnes non modifiable
            slotProps={{
              inputLabel: { sx: { color: "#aaa" } },
              input: { sx: { color: "#E5E7EB" } },
              htmlInput: { min: 1 },
            }}
            sx={{
              mt: 1,
              "& .MuiOutlinedInput-root": {
                "& fieldset": { borderColor: "#555" },
                "&:hover fieldset": { borderColor: "#90CAF9" },
                "&.Mui-focused fieldset": { borderColor: "#90CAF9" },
              },
              "& .MuiFormHelperText-root": { color: "#aaa" },
            }}
          />

          <DateTimePicker
            label="Date de début"
            format="DD/MM/YYYY HH:mm"
            value={dateDebut}
            onChange={(newValue) => {
              // si la réservation a déjà commencé, on ne laisse pas changer la date de début
              if (!hasStarted) {
                setDateDebut(roundToNearestQuarterHour(newValue));
              }
            }}
            ampm={false}
            minutesStep={15}
            shouldDisableTime={(value, view) => {
              if (view === "minutes") {
                const minutes = value.minute();
                return minutes % 15 !== 0;
              }
              if (view === "hours") return shouldDisableTime(value, view);
              return false;
            }}
            slotProps={{
              textField: {
                "data-testid": "date-debut-picker",
                disabled: hasStarted, 
                error:
                  (!hasStarted && errors.dateDebut) ||
                  (!hasStarted && errors.dateInvalide) ||
                  errors.conflit,
                helperText: !hasStarted
                  ? errors.dateDebut
                    ? "La date de début est requise"
                    : errors.dateInvalide
                    ? "La date ne peut pas être antérieure à maintenant"
                    : errors.conflit
                    ? "Ce créneau est déjà réservé pour cette salle"
                    : ""
                  : errors.conflit
                  ? "Ce créneau est déjà réservé pour cette salle"
                  : "",
                InputLabelProps: { sx: { color: "#aaa !important" } },
                InputProps: { sx: { color: "#E5E7EB !important" } },
                sx: {
                  "& .MuiOutlinedInput-root": {
                    "& fieldset": {
                      borderColor: "#555 !important",
                    },
                    "&:hover fieldset": {
                      borderColor: "#90CAF9 !important",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "#90CAF9 !important",
                    },
                  },
                  "& .MuiInputBase-input": {
                    color: "#E5E7EB !important",
                    "&::placeholder": { color: "#aaa !important", opacity: 1 },
                  },
                  "& .MuiInputLabel-root": { color: "#aaa !important" },
                  "& .MuiSvgIcon-root": { color: "#E5E7EB !important" },
                },
              },
            }}
          />

          <DateTimePicker
            label="Date de fin"
            format="DD/MM/YYYY HH:mm"
            value={dateFin}
            onChange={(newValue) =>
              setDateFin(roundToNearestQuarterHour(newValue))
            }
            ampm={false}
            minutesStep={15}
            shouldDisableTime={(value, view) => {
              if (view === "minutes") {
                const minutes = value.minute();
                return minutes % 15 !== 0;
              }
              if (view === "hours") return shouldDisableTime(value, view);
              return false;
            }}
            views={["year", "month", "day", "hours", "minutes"]}
            slotProps={{
              textField: {
                "data-testid": "date-fin-picker",
                error: errors.dateFin || errors.ordreDates || errors.conflit,
                helperText: errors.dateFin
                  ? "La date de fin est requise"
                  : errors.ordreDates
                  ? "La fin doit être après le début"
                  : errors.conflit
                  ? "Ce créneau est déjà réservé pour cette salle"
                  : "",
                InputLabelProps: { sx: { color: "#aaa !important" } },
                InputProps: { sx: { color: "#E5E7EB !important" } },
                sx: {
                  "& .MuiOutlinedInput-root": {
                    "& fieldset": {
                      borderColor: "#555 !important",
                    },
                    "&:hover fieldset": {
                      borderColor: "#90CAF9 !important",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "#90CAF9 !important",
                    },
                  },
                  "& .MuiInputBase-input": {
                    color: "#E5E7EB !important",
                    "&::placeholder": { color: "#aaa !important", opacity: 1 },
                  },
                  "& .MuiInputLabel-root": { color: "#aaa !important" },
                  "& .MuiSvgIcon-root": { color: "#E5E7EB !important" },
                },
              },
            }}
          />
        </DialogContent>

        <DialogActions
          sx={{
            p: 2,
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <Button
            variant="contained"
            onClick={handleSubmit}
            sx={{
              backgroundColor: "#1976d2",
              "&:hover": { backgroundColor: "#1565c0" },
              fontWeight: 600,
              textTransform: "uppercase",
            }}
          >
            Valider
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast confirmation */}
      <Snackbar
        open={toastOpen}
        autoHideDuration={3000}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setToastOpen(false)}
          severity="success"
          variant="filled"
          sx={{
            backgroundColor: "#4caf50",
            color: "#fff",
            fontWeight: 600,
          }}
        >
          Réservation mise à jour avec succès
        </Alert>
      </Snackbar>
    </LocalizationProvider>
  );
}
