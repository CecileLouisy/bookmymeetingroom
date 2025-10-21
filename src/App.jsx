import React from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./Components/Header";
import NosSalles from "./pages/NosSalles";
import PlanningGlobal from "./pages/PlanningGlobal";
import "./App.css";

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<NosSalles />} />
        <Route path="/salles" element={<NosSalles />} />
        <Route path="/planningGlobal" element={<PlanningGlobal />} />
      </Routes>
    </>
  );
}
