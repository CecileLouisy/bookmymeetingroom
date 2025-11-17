import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  IconButton,
  Button,
  Box,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import AjouterSalle from "../components/modales/salle/AjouterSalle";
import ModifierSalle from "../components/modales/salle/ModifierSalle";
import SupprimerSalle from "../components/modales/salle/SupprimerSalle";
import ReserverSalle from "../components/modales/reservation/ReserverSalle";

export default function NosSalles() {
  const [salles, setSalles] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [selectedSalleId, setSelectedSalleId] = useState(null);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);

  const [openReserveModal, setOpenReserveModal] = useState(false);
  const [selectedSalle, setSelectedSalle] = useState(null);

  const navigate = useNavigate();

  const handleOpenReserve = (salle) => {
    setSelectedSalle(salle);
    setOpenReserveModal(true);
  };

  const handleOpenDelete = (id) => {
    setSelectedSalleId(id);
    setOpenDeleteModal(true);
  };

  const handleOpenEdit = (id) => {
    setSelectedSalleId(id);
    setOpenEditModal(true);
  };

  const handleVoirReservations = (idSalle) => {
    navigate(`/planningSalle/${idSalle}`);
  };

  useEffect(() => {
    fetch("http://localhost:3001/salles")
      .then((res) => res.json())
      .then((data) => setSalles(data))
      .catch((error) =>
        console.error("Erreur lors du chargement des salles :", error)
      );
  }, []);

  const handleOpenModal = () => setOpenModal(true);
  const handleCloseModal = () => setOpenModal(false);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 4, fontWeight: 700 }}>
        Nos Salles
      </Typography>

      <Grid container spacing={3}>

        {/* Carte Ajouter une salle */}
        <Grid item xs={12} sm={6} md={4}>
          <Card
            onClick={handleOpenModal}
            sx={{
              backgroundColor: "#1e1e1e",
              color: "#E5E7EB",
              border: "1px solid #333",
              borderRadius: 3,
              boxShadow: 2,
              p: 1,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              transition: "all 0.2s ease-in-out",
              "&:hover": {
                backgroundColor: "#222",
                borderColor: "#90CAF9",
                transform: "scale(1.02)",
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                py: 4,
              }}
            >
              <AddIcon sx={{ fontSize: 36, color: "#90CAF9", mb: 1 }} />
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  color: "#E5E7EB",
                }}
              >
                Ajouter une salle
              </Typography>
            </Box>
          </Card>
        </Grid>


        {/* Cartes des salles */}
        {salles.map((salle) => (
          <Grid item xs={12} sm={6} md={4} key={salle.id}>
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
                  onClick={() => handleOpenEdit(salle.id)}
                >
                  <EditIcon fontSize="small" />
                </IconButton>

                <IconButton
                  aria-label="supprimer"
                  size="small"
                  sx={{ color: "#f44336" }}
                  onClick={() => handleOpenDelete(salle.id)}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>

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
                  onClick={() => handleOpenReserve(salle)}
                >
                  Réserver
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  color="primary"
                  sx={{ textTransform: "none" }}
                  onClick={() => handleVoirReservations(salle.id)}
                >
                  Voir les réservations
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Modales */}
      <AjouterSalle open={openModal} onClose={handleCloseModal} />
      <ModifierSalle open={openEditModal} onClose={() => setOpenEditModal(false)} salleId={selectedSalleId} />
      <SupprimerSalle open={openDeleteModal} onClose={() => setOpenDeleteModal(false)} salleId={selectedSalleId} />
      <ReserverSalle open={openReserveModal} onClose={() => setOpenReserveModal(false)} salle={selectedSalle} />


    </Box>
  );
}
