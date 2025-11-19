import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Box,
  Typography,
  Button,
  IconButton,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import dayjs from "dayjs";
import "dayjs/locale/fr";

import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

import ModifierReservation from "../components/modales/reservation/ModifierReservation";
import SupprimerReservation from "../components/modales/reservation/SupprimerReservation";

dayjs.locale("fr");

export default function PlanningGlobal({ initialDate }) {
  const [salles, setSalles] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState(null);

  const [selectedDate, setSelectedDate] = useState(() =>
    initialDate ? dayjs(initialDate) : dayjs().startOf("day")
  );

  const [reservationSelectionnee, setReservationSelectionnee] =
    useState(null);
  const [salleSelectionnee, setSalleSelectionnee] = useState(null);
  const [modifierOpen, setModifierOpen] = useState(false);

  const [reservationASupprimer, setReservationASupprimer] =
    useState(null);
  const [supprimerOpen, setSupprimerOpen] = useState(false);

  useEffect(() => {
    const chargerDonnees = async () => {
      try {
        setLoading(true);
        setErreur(null);

        const resSalles = await fetch(
          "http://localhost:3001/salles"
        );
        const dataSalles = await resSalles.json();

        const resResa = await fetch(
          "http://localhost:3001/reservations"
        );
        const dataResa = await resResa.json();

        setSalles(dataSalles);
        setReservations(dataResa);
      } catch (e) {
        setErreur("Impossible de charger le planning global.");
      } finally {
        setLoading(false);
      }
    };

    chargerDonnees();
  }, []);

  const handlePrevDay = () => {
    setSelectedDate((d) => d.subtract(1, "day"));
  };

  const handleNextDay = () => {
    setSelectedDate((d) => d.add(1, "day"));
  };

  const handleToday = () => {
    setSelectedDate(dayjs().startOf("day"));
  };

  const handleDateChange = (newValue) => {
    if (!newValue) return;
    const d = dayjs(newValue);
    if (!d.isValid()) return;
    setSelectedDate(d.startOf("day"));
  };

  const handleOpenModifier = (reservation) => {
    setReservationSelectionnee(reservation);
    const salle =
      salles.find((s) => s.id === reservation.idSalle) || null;
    setSalleSelectionnee(salle);
    setModifierOpen(true);
  };

  const handleCloseModifier = () => {
    setModifierOpen(false);
    setReservationSelectionnee(null);
    setSalleSelectionnee(null);
  };

  const handleOpenSupprimer = (reservation) => {
    setReservationASupprimer(reservation);
    setSupprimerOpen(true);
  };

  const handleCloseSupprimer = () => {
    setSupprimerOpen(false);
    setReservationASupprimer(null);
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography sx={{ color: "#E5E7EB" }}>
          Chargement du planning global...
        </Typography>
      </Box>
    );
  }

  if (erreur) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error">{erreur}</Typography>
      </Box>
    );
  }

  const hours = Array.from({ length: 24 }, (_, h) => h);
  const totalMinutes = 24 * 60;
  const gridColumns = `200px repeat(${hours.length}, minmax(40px, 1fr))`;

  const dayStart = selectedDate.startOf("day");
  const dayEnd = dayStart.add(1, "day");

  // Segments de réservation pour la journée sélectionnée
  const segments = reservations.flatMap((r) => {
    const start = dayjs(r.dateDebut);
    const end = dayjs(r.dateFin);

    const segmentStart = start.isAfter(dayStart) ? start : dayStart;
    const segmentEnd = end.isBefore(dayEnd) ? end : dayEnd;

    if (!segmentEnd.isAfter(segmentStart)) return [];

    return [
      {
        ...r,
        segmentStart,
        segmentEnd,
      },
    ];
  });

  const segmentsParSalle = segments.reduce((acc, seg) => {
    if (!acc[seg.idSalle]) acc[seg.idSalle] = [];
    acc[seg.idSalle].push(seg);
    return acc;
  }, {});

  const hasSegments = Object.values(segmentsParSalle).some(
    (list) => list.length > 0
  );

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="fr">
      <Box sx={{ p: 3 }}>
        {/* Header principal */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            mb: 3,
          }}
        >
          <Box sx={{ flex: 1 }} />
          <Typography
            variant="h4"
            sx={{
              flex: 1,
              textAlign: "center",
              fontWeight: 700,
              color: "#E5E7EB",
            }}
          >
            Planning des salles
          </Typography>
          <Box
            sx={{ flex: 1, display: "flex", justifyContent: "flex-end" }}
          >
            <Button component={Link} to="/salles" variant="outlined">
              RETOUR AUX SALLES
            </Button>
          </Box>
        </Box>

        {/* Navbar planning */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            mb: 2,
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Button
            variant="outlined"
            size="small"
            onClick={handlePrevDay}
          >
            Jour précédent
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={handleToday}
          >
            Aujourd&apos;hui
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={handleNextDay}
          >
            Jour suivant
          </Button>

          <Typography
            sx={{ color: "#E5E7EB", fontWeight: 600, ml: 2 }}
          >
            {selectedDate.locale("fr").format("dddd D MMMM YYYY")}
          </Typography>

          <DatePicker
            label="Aller à la date"
            value={selectedDate}
            onChange={handleDateChange}
            format="DD/MM/YYYY"
            slotProps={{
              textField: {
                size: "small",
                InputLabelProps: { sx: { color: "#aaa !important" } },
                InputProps: { sx: { color: "#E5E7EB !important" } },
                sx: {
                  minWidth: 180,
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

        </Box>

        {/* Grille du planning */}
        <Box
          sx={{
            mt: 1,
            p: 2,
            borderRadius: 2,
            border: "1px solid #333",
            backgroundColor: "#020617",
            overflowX: "auto",
          }}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: gridColumns,
              rowGap: 1.5,
              columnGap: 0.5,
              minWidth: 900,
            }}
          >
            {/* En-têtes des heures */}
            <Box />
            {hours.map((h) => (
              <Box
                key={`header-${h}`}
                sx={{
                  textAlign: "center",
                  fontSize: 12,
                  color: "#9CA3AF",
                }}
              >
                {String(h).padStart(2, "0")}h
              </Box>
            ))}

            {/* Une ligne par salle */}
            {salles.map((salle) => {
              const salleSegments = segmentsParSalle[salle.id] || [];

              return (
                <Box
                  key={salle.id}
                  sx={{
                    display: "contents",
                  }}
                >
                  {/* Colonne Nom des salles */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-start",
                      pr: 1,
                      color: "#E5E7EB",
                      fontWeight: 600,
                      fontSize: 14,
                      whiteSpace: "nowrap",
                      backgroundColor: "#030712",
                    }}
                  >
                    {salle.nomSalle || salle.id}
                  </Box>

                  {/* Ligne de timeline */}
                  <Box
                    sx={{
                      position: "relative",
                      gridColumn: `2 / span ${hours.length}`,
                      height: 40,
                      backgroundColor: "#020617",
                      borderRadius: 2,
                      border: "1px solid #4d5463ff",
                      overflow: "hidden",
                    }}
                  >
                    {/* Traits d'heures */}
                    {hours.map((h, index) => {
                      const denom = Math.max(1, hours.length - 1);
                      const left = (index / denom) * 100;
                      return (
                        <Box
                          key={`line-${salle.id}-${h}`}
                          sx={{
                            position: "absolute",
                            top: 0,
                            bottom: 0,
                            left: `${left}%`,
                            borderLeft: "1px solid #4d5463ff",
                            zIndex: 0,
                            opacity: 0.5,
                          }}
                        />
                      );
                    })}

                    {/* Segments de réservation */}
                    {salleSegments.map((seg) => {
                      let startMinutes = seg.segmentStart.diff(
                        dayStart,
                        "minute"
                      );
                      let endMinutes = seg.segmentEnd.diff(
                        dayStart,
                        "minute"
                      );

                      if (
                        endMinutes === 0 &&
                        seg.segmentEnd.isAfter(seg.segmentStart)
                      ) {
                        endMinutes = 24 * 60;
                      }

                      let left = Math.max(
                        0,
                        (startMinutes / totalMinutes) * 100
                      );
                      let width = Math.max(
                        2,
                        ((endMinutes - startMinutes) / totalMinutes) *
                        100
                      );

                      const rightMarginPercent = 0.1;
                      const maxWidth = 100 - rightMarginPercent - left;
                      if (width > maxWidth) {
                        width = Math.max(2, maxWidth);
                      }

                      return (
                        <Box
                          key={seg.id}
                          data-testid={`global-reservation-${seg.id}`}
                          sx={{
                            position: "absolute",
                            top: 6,
                            left: `${left}%`,
                            width: `${width}%`,
                            minWidth: 70,
                            height: "70%",
                            background:
                              "linear-gradient(135deg, #0a1c43ff, #163a74ff)",
                            boxShadow: 3,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            px: 1,
                            zIndex: 1,
                            color: "#E5E7EB",
                            fontSize: 13,
                            boxSizing: "border-box",
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: 13,
                              fontWeight: 500,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {`${seg.nbPersonnes} personne${seg.nbPersonnes > 1 ? "s" : ""
                              }`}
                          </Typography>

                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 0.25,
                            }}
                          >
                            <IconButton
                              size="small"
                              aria-label="modifier la réservation"
                              data-testid={`edit-reservation-${seg.id}`}
                              sx={{
                                color: "#b1c8f1ff",
                                p: 0.25,
                              }}
                              onClick={() => handleOpenModifier(seg)}
                            >
                              <EditIcon fontSize="inherit" />
                            </IconButton>
                            <IconButton
                              size="small"
                              aria-label="supprimer la réservation"
                              data-testid={`delete-reservation-${seg.id}`}
                              sx={{
                                color: "#ae1010ff",
                                p: 0.25,
                              }}
                              onClick={() => handleOpenSupprimer(seg)}
                            >
                              <DeleteIcon fontSize="inherit" />
                            </IconButton>
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              );
            })}
          </Box>

          {!hasSegments && (
            <Typography
              sx={{ mt: 2, color: "#9CA3AF", fontStyle: "italic" }}
            >
              Aucune réservation pour ce jour.
            </Typography>
          )}
        </Box>

        {/* Modales */}
        <ModifierReservation
          open={modifierOpen}
          onClose={handleCloseModifier}
          salle={salleSelectionnee}
          reservation={reservationSelectionnee}
        />

        <SupprimerReservation
          open={supprimerOpen}
          onClose={handleCloseSupprimer}
          reservationId={reservationASupprimer?.id || null}
        />
      </Box>
    </LocalizationProvider>
  );
}
