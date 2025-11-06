import { useState } from "react";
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

export default function AjouterSalle({ open, onClose }) {
  const [nomSalle, setNomSalle] = useState("");
  const [capaciteSalle, setCapaciteSalle] = useState("");
  const [errors, setErrors] = useState({ nomSalle: false, capaciteSalle: false });
  const [toastOpen, setToastOpen] = useState(false);

  const handleSubmit = async () => {
    // Validation du formulaire
    const newErrors = {
      nomSalle: nomSalle.trim() === "",
      capaciteSalle: capaciteSalle === "" || Number(capaciteSalle) < 1,
    };
    setErrors(newErrors);

    if (Object.values(newErrors).some(Boolean)) return;

    await fetch("http://localhost:3001/salles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nomSalle,
        capaciteSalle: Number(capaciteSalle),
      }),
    });

    setToastOpen(true);
    onClose();
    setNomSalle("");
    setCapaciteSalle("");
    setErrors({ nomSalle: false, capaciteSalle: false });

    // Attendre 1 seconde puis recharger la page
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };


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
            Ajouter une salle
          </Typography>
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
            label="Nom de la salle"
            variant="outlined"
            value={nomSalle}
            onChange={(e) => setNomSalle(e.target.value)}
            error={errors.nomSalle}
            helperText={errors.nomSalle && "Le nom est requis"}
            slotProps={{
              inputLabel: { sx: { color: "#aaa" } },
              input: { sx: { color: "#E5E7EB" } },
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
            label="Capacité"
            type="number"
            variant="outlined"
            value={capaciteSalle}
            onChange={(e) => setCapaciteSalle(e.target.value)}
            error={errors.capaciteSalle}
            helperText={
              errors.capaciteSalle && "La capacité doit être au moins de 1"
            }
            slotProps={{
              inputLabel: { sx: { color: "#aaa" } },
              input: { sx: { color: "#E5E7EB" } },
              htmlInput: { min: 1 },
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
          Salle créée avec succès
        </Alert>
      </Snackbar>
    </>
  );
}
