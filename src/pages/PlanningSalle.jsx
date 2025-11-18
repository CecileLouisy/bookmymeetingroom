import { useEffect, useState, Fragment } from "react";
import { useParams, Link } from "react-router-dom";
import { Box, Typography, Button, IconButton } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import dayjs from "dayjs";
import "dayjs/locale/fr";
import ModifierReservation from "../components/modales/reservation/ModifierReservation";
import SupprimerReservation from "../components/modales/reservation/SupprimerReservation";

dayjs.locale("fr");

export default function PlanningSalle() {
  const { idSalle } = useParams();
  const [salle, setSalle] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState(null);

  const [reservationSelectionnee, setReservationSelectionnee] = useState(null);
  const [modifierOpen, setModifierOpen] = useState(false);

  const [reservationASupprimerId, setReservationASupprimerId] = useState(null);
  const [supprimerOpen, setSupprimerOpen] = useState(false);


  const handleOpenModifier = (reservation) => {
    setReservationSelectionnee(reservation);
    setModifierOpen(true);
  };

  const handleCloseModifier = () => {
    setModifierOpen(false);
  };

  useEffect(() => {
    const chargerDonnees = async () => {
      try {
        setLoading(true);
        setErreur(null);

        const resSalle = await fetch(
          `http://localhost:3001/salles/${idSalle}`
        );
        const dataSalle = await resSalle.json();
        setSalle(dataSalle);

        const resReservations = await fetch(
          `http://localhost:3001/reservations?idSalle=${idSalle}`
        );
        const dataReservations = await resReservations.json();
        setReservations(dataReservations);
      } catch (e) {
        setErreur("Impossible de charger le planning de cette salle.");
      } finally {
        setLoading(false);
      }
    };

    chargerDonnees();
  }, [idSalle]);

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography sx={{ color: "#E5E7EB" }}>
          Chargement du planning...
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

  if (reservations.length === 0) {
    return (
      <Box sx={{ p: 3 }}>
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
              flex: "0 0 auto",
              textAlign: "center",
              fontWeight: 700,
              color: "#E5E7EB",
            }}
          >
            {`Planning de la salle ${salle?.nomSalle ?? ""}`}
          </Typography>

          <Box sx={{ flex: 1, display: "flex", justifyContent: "flex-end" }}>
            <Button
              component={Link}
              to="/salles"
              variant="outlined"
              sx={{
                whiteSpace: "nowrap",
                ml: 2,
              }}
            >
              RETOUR AUX SALLES
            </Button>
          </Box>
        </Box>

        <Typography sx={{ color: "#aaa" }}>
          Aucune réservation pour cette salle.
        </Typography>
      </Box>
    );
  }

  // Segmentation des reservations en journées
  const segments = reservations.flatMap((r) => {
    const start = dayjs(r.dateDebut);
    const end = dayjs(r.dateFin);
    const segs = [];

    let currentDay = start.startOf("day");
    const endDay = end.startOf("day");

    while (currentDay.isBefore(endDay) || currentDay.isSame(endDay)) {
      const dayStart = currentDay;
      const dayEnd = currentDay.add(1, "day");

      const segmentStart = start.isAfter(dayStart) ? start : dayStart;
      const segmentEnd = end.isBefore(dayEnd) ? end : dayEnd;

      if (segmentEnd.isAfter(segmentStart)) {
        segs.push({
          ...r,
          segmentStart,
          segmentEnd,
          dayKey: dayStart.format("YYYY-MM-DD"),
        });
      }

      currentDay = currentDay.add(1, "day");
    }

    return segs;
  });

  const segmentsParJour = segments.reduce((acc, seg) => {
    if (!acc[seg.dayKey]) acc[seg.dayKey] = [];
    acc[seg.dayKey].push(seg);
    return acc;
  }, {});

  const jours = Object.keys(segmentsParJour).sort();

  const hours = Array.from({ length: 24 }, (_, h) => h);
  const totalMinutes = 24 * 60;

  const gridColumns = `180px repeat(${hours.length}, minmax(40px, 1fr))`;

  return (
    <Box sx={{ p: 3 }}>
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
          {`Planning de la salle ${salle?.nomSalle ?? ""}`}
        </Typography>

        <Box sx={{ flex: 1, display: "flex", justifyContent: "flex-end" }}>
          <Button component={Link} to="/salles" variant="outlined">
            RETOUR AUX SALLES
          </Button>
        </Box>
      </Box>

      <Box
        data-testid="agenda-salle"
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

          {/* Une ligne par jour */}
          {jours.map((jour) => {
            const daySegments = segmentsParJour[jour];

            return (
              <Fragment key={jour}>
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
                  }}
                >
                  {dayjs(jour).format("dddd D/MM")}
                </Box>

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
                        key={`line-${h}`}
                        sx={{
                          position: "absolute",
                          top: 0,
                          bottom: 0,
                          left: `${left}%`,
                          borderLeft: "1px solid #4d5463ff",
                          zIndex: 0,
                          opacity: 0.6,
                        }}
                      />
                    );
                  })}

                  {/* Segments de réservation */}
                  {daySegments.map((seg) => {
                    const start = seg.segmentStart;
                    const end = seg.segmentEnd;

                    let startMinutes = start.hour() * 60 + start.minute();
                    let endMinutes = end.hour() * 60 + end.minute();

                    if (endMinutes === 0 && end.isAfter(start)) {
                      endMinutes = 24 * 60;
                    }

                    let left = Math.max(
                      0,
                      (startMinutes / totalMinutes) * 100
                    );
                    let width = Math.max(
                      2,
                      ((endMinutes - startMinutes) / totalMinutes) * 100
                    );

                    const rightMarginPercent = 0.1;
                    const maxWidth = 100 - rightMarginPercent - left;
                    if (width > maxWidth) {
                      width = Math.max(2, maxWidth);
                    }

                    return (
                      <Box
                        key={`${seg.id}-${seg.dayKey}`}
                        data-testid={`reservation-${seg.id}`}
                        sx={{
                          position: "absolute",
                          top: 6,
                          left: `${left}%`,
                          width: `${width}%`,
                          minWidth: 70,
                          height: "70%",
                          background:
                            "linear-gradient(135deg, #0a1c43ff, #163a74ff)",
                          borderRadius: 0,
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
                            sx={{ color: "#b1c8f1ff", p: 0.25 }}
                            onClick={() => handleOpenModifier(seg)}
                          >
                            <EditIcon fontSize="inherit" />
                          </IconButton>
                          <IconButton
                            size="small"
                            aria-label="supprimer la réservation"
                            data-testid={`delete-reservation-${seg.id}`}
                            sx={{ color: "#ae1010ff", p: 0.25 }}
                            onClick={() => {
                              setReservationASupprimerId(seg.id);
                              setSupprimerOpen(true);
                            }}
                          >
                            <DeleteIcon fontSize="inherit" />
                          </IconButton>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              </Fragment>
            );
          })}
        </Box>
      </Box>
      {/* Modales */}
      <ModifierReservation
        open={modifierOpen}
        onClose={handleCloseModifier}
        salle={salle}
        reservation={reservationSelectionnee}
      />
      <SupprimerReservation
        open={supprimerOpen}
        onClose={() => setSupprimerOpen(false)}
        reservationId={reservationASupprimerId}
      />

    </Box>
  );
}
