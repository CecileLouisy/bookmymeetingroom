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

export default function ReserverSalle({ open, onClose, salle }) {
  const [nbPersonnes, setNbPersonnes] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [errors, setErrors] = useState({
    nbPersonnes: false,
    dateDebut: false,
    dateFin: false,
    capacite: false,
    dateInvalide: false,
    ordreDates: false,
  });
  const [toastOpen, setToastOpen] = useState(false);

  // Formattage date
  const toLocalISOString = (date) => {
    const tzOffset = date.getTimezoneOffset() * 60000; 
    const localISO = new Date(date - tzOffset).toISOString().slice(0, 16);
    return localISO;
  };

   // Fonction d'arrondi au prochain quart d'heure
  const getNextQuarterHour = () => {
    const now = new Date();
    const minutes = now.getMinutes();
    const remainder = 15 - (minutes % 15);
    now.setMinutes(minutes + remainder);
    now.setSeconds(0, 0);
    return now;
  };

   // Initialisation des dates
  useEffect(() => {
    if (open) {
      const debut = getNextQuarterHour();
      const fin = new Date(debut.getTime() + 60 * 60 * 1000); // +1h
      setDateDebut(toLocalISOString(debut));
      setDateFin(toLocalISOString(fin));
    }
  }, [open]);

  const handleSubmit = async () => {
    const now = new Date();
    const dateDebutObj = dateDebut ? new Date(dateDebut) : null;
    const dateFinObj = dateFin ? new Date(dateFin) : null;

    const newErrors = {
      nbPersonnes: nbPersonnes === "" || Number(nbPersonnes) < 1,
      dateDebut: !dateDebut,
      dateFin: !dateFin,
      capacite:
        salle && nbPersonnes !== "" && Number(nbPersonnes) > salle.capaciteSalle,
      dateInvalide: dateDebutObj && dateDebutObj < now,
      ordreDates: dateDebutObj && dateFinObj && dateFinObj <= dateDebutObj,
    };

    setErrors(newErrors);

    if (Object.values(newErrors).some(Boolean)) return;

    await fetch("http://localhost:3001/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nbPersonnes: Number(nbPersonnes),
        dateDebut,
        dateFin,
        idSalle: salle.id,
      }),
    });

    setToastOpen(true);
    onClose();
    setNbPersonnes("");
    setDateDebut("");
    setDateFin("");
    setErrors({
      nbPersonnes: false,
      dateDebut: false,
      dateFin: false,
      capacite: false,
      dateInvalide: false,
      ordreDates: false,
    });

    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  const nowIso = toLocalISOString(new Date());

  return (
    <>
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
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#E5E7EB" }}>
            Réserver une salle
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
                ? "Le nombre de personnes dépasse la capacité de la salle"
                : ""
            }
            slotProps={{
              inputLabel: { sx: { color: "#aaa" } },
              input: { sx: { color: "#E5E7EB" } },
              htmlInput: { min: 1 },
            }}
            sx={{
              mt: 1,
              "& .MuiOutlinedInput-root": {
                "& fieldset": { borderColor: "#444" },
                "&:hover fieldset": { borderColor: "#90CAF9" },
                "&.Mui-focused fieldset": { borderColor: "#90CAF9" },
              },
            }}
          />

          <TextField
            label="Date de début"
            type="datetime-local"
            variant="outlined"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
            error={errors.dateDebut || errors.dateInvalide}
            helperText={
              errors.dateDebut
                ? "La date de début est requise"
                : errors.dateInvalide
                ? "La date de début ne peut pas être antérieure à maintenant"
                : ""
            }
            slotProps={{
              inputLabel: { shrink: true, sx: { color: "#aaa" } },
              input: {
                sx: {
                  color: "#E5E7EB",
                  "&::-webkit-datetime-edit": { color: "transparent" },
                  "&:focus::-webkit-datetime-edit": { color: "#E5E7EB" },
                  "&::-webkit-calendar-picker-indicator": { filter: "invert(1)" },
                },
                inputProps: {
                  min: nowIso, // bloque les dates antérieures à maintenant
                  step: 900 // pas de 15min
                },
              },
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                "& fieldset": { borderColor: "#444" },
                "&:hover fieldset": { borderColor: "#90CAF9" },
                "&.Mui-focused fieldset": { borderColor: "#90CAF9" },
              },
            }}
          />

          <TextField
            label="Date de fin"
            type="datetime-local"
            variant="outlined"
            value={dateFin}
            onChange={(e) => setDateFin(e.target.value)}
            error={errors.dateFin || errors.ordreDates}
            helperText={
              errors.dateFin
                ? "La date de fin est requise"
                : errors.ordreDates
                ? "La date de fin doit être postérieure à la date de début"
                : ""
            }
            slotProps={{
              inputLabel: { shrink: true, sx: { color: "#aaa" } },
              input: {
                sx: {
                  color: "#E5E7EB",
                  "&::-webkit-datetime-edit": { color: "transparent" },
                  "&:focus::-webkit-datetime-edit": { color: "#E5E7EB" },
                  "&::-webkit-calendar-picker-indicator": { filter: "invert(1)" },
                },
                inputProps: {
                  min: dateDebut || nowIso, // bloque avant date de début ou avant maintenant
                  step: 900
                },
              },
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                "& fieldset": { borderColor: "#444" },
                "&:hover fieldset": { borderColor: "#90CAF9" },
                "&.Mui-focused fieldset": { borderColor: "#90CAF9" },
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
          Réservation créée avec succès
        </Alert>
      </Snackbar>
    </>
  );
}
