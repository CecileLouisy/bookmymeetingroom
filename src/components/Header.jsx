import * as React from "react";
import { Link as RouterLink } from "react-router-dom";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Link from "@mui/material/Link";
import Box from "@mui/material/Box";

export default function Header() {
  return (
    <AppBar
      position="fixed" 
      elevation={0}
      sx={{
        backgroundColor: "#0B0F19",
        color: "#E5E7EB",
        borderBottom: "1px solid #444", 
        width: "100%", 
        left: 0,
        top: 0,
      }}
    >
      <Toolbar
        disableGutters
        sx={{
          justifyContent: "space-between",
          alignItems: "center",
          minHeight: 64,
          px: { xs: 2, sm: 4 },
          maxWidth: "1280px",
          mx: "auto", 
          width: "100%",
        }}
      >
        {/* Liens à gauche */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 6}}>
          <Link
            component={RouterLink}
            to="/salles"
            underline="none"
            color="inherit"
            sx={{
              fontWeight: 600,
              fontSize: 16,
              "&:hover": { color: "#90CAF9" },
            }}
          >
            Nos Salles
          </Link>
          <Link
            component={RouterLink}
            to="/planningGlobal"
            underline="none"
            color="inherit"
            sx={{
              fontWeight: 600,
              fontSize: 16,
              "&:hover": { color: "#90CAF9" },
            }}
          >
            Planning
          </Link>
        </Box>

        {/* Titre centré */}
        <Typography
          component={RouterLink}
          to="/"
          sx={{
            textDecoration: "none",
            color: "inherit",
            fontWeight: 800,
            fontSize: { xs: 20, sm: 26 },
            letterSpacing: 0.3,
            textAlign: "center",
            "&:hover": { color: "#90CAF9" },
          }}
        >
          BookMyMeetingRoom
        </Typography>

        {/* Espaceur à droite pour équilibrer */}
        <Box sx={{ width: "200px" }} />
      </Toolbar>
    </AppBar>
  );
}
