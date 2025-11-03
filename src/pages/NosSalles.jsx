import { useEffect, useState } from "react";
import { Grid, Card, CardContent, CardActions, Typography, IconButton, Button, Box } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";

export default function NosSalles() {
  const [salles, setSalles] = useState([]);

  useEffect(() => {    
    fetch("http://localhost:3001/salles")
      .then((res) => res.json())
      .then((data) => setSalles(data))
      .catch((error) => console.error("Erreur lors du chargement des salles :", error));
  }, []);

return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 4, fontWeight: 700 }}>
        Nos Salles
      </Typography>

      <Grid container spacing={3}>
        {salles.map((salle) => (
          <Grid item xs={12} sm={6} md={4} key={salle.idSalle}>
            <Card
              sx={{
                backgroundColor: "#1e1e1e",
                color: "#E5E7EB",
                border: "1px solid #333",
                borderRadius: 3,
                boxShadow: 2,
                p: 1,
              }}
            >
              {/* Ligne du haut : icônes à droite */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 1,
                }}
              >
                <IconButton
                  aria-label="modifier"
                  size="small"
                  sx={{ color: "#90CAF9" }}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton
                  aria-label="supprimer"
                  size="small"
                  sx={{ color: "#f44336" }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>

              {/* Contenu principal */}
              <CardContent sx={{ textAlign: "center" }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {salle.nomSalle}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 1, color: "#ccc" }}
                >
                  Capacité : {salle.capaciteSalle} personnes
                </Typography>
              </CardContent>

              {/* Boutons d’action */}
              <CardActions
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  gap: 2,
                  mb: 1,
                }}
              >
                <Button
                  variant="contained"
                  size="small"
                  color="primary"
                  sx={{ textTransform: "none" }}
                >
                  Réserver
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  color="primary"
                  sx={{ textTransform: "none" }}
                >
                  Voir les réservations
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
