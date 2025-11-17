import { Routes, Route } from "react-router-dom";
import Header from "./Components/Header";
import NosSalles from "./pages/NosSalles";
import PlanningGlobal from "./pages/PlanningGlobal";
import PlanningSalle from "./pages/PlanningSalle";
import "./App.css";
import "react-big-calendar/lib/css/react-big-calendar.css";

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<NosSalles />} />
        <Route path="/salles" element={<NosSalles />} />
        <Route path="/planningSalle/:idSalle" element={<PlanningSalle />} />
        <Route path="/planningGlobal" element={<PlanningGlobal />} />
      </Routes>
    </>
  );
}
