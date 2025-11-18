import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Snackbar,
  Alert,
  Typography,
  Box,
} from "@mui/material";

export default function SupprimerReservation({ open, onClose, reservationId }) {
  const [toastOpen, setToastOpen] = useState(false);

  const handleDelete = async () => {
    if (!reservationId) return;

    await fetch(`http://localhost:3001/reservations/${reservationId}`, {
      method: "DELETE",
    });

    setToastOpen(true);
    onClose();

    // Recharge la page après 1 seconde 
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
            Confirmation de suppression
          </Typography>
        </DialogTitle>

        <DialogContent>
          <Box sx={{ py: 2 }}>
            <Typography
              variant="body1"
              sx={{ color: "#ccc", textAlign: "center", mb: 1 }}
            >
              Voulez-vous vraiment supprimer cette réservation ?
            </Typography>
          </Box>
        </DialogContent>

        <DialogActions
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            p: 2,
            gap: 1,
          }}
        >
          <Button
            onClick={onClose}
            variant="outlined"
            sx={{
              borderColor: "#555",
              color: "#E5E7EB",
              "&:hover": { borderColor: "#90CAF9", color: "#90CAF9" },
              fontWeight: 600,
              textTransform: "uppercase",
            }}
          >
            Annuler
          </Button>

          <Button
            onClick={handleDelete}
            variant="contained"
            sx={{
              backgroundColor: "#d32f2f",
              "&:hover": { backgroundColor: "#b71c1c" },
              fontWeight: 600,
              textTransform: "uppercase",
            }}
          >
            Confirmer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast de confirmation */}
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
          Réservation supprimée avec succès
        </Alert>
      </Snackbar>
    </>
  );
}
