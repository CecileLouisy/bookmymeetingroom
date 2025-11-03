import { useEffect, useState } from "react";

export default function NosSalles() {
  const [salles, setSalles] = useState([]);

  useEffect(() => {    
    fetch("http://localhost:3001/salles")
      .then((res) => res.json())
      .then((data) => setSalles(data))
      .catch((error) => console.error("Erreur lors du chargement des salles :", error));
  }, []);

  return (
    <div>
      <h1>Nos Salles</h1>
      <div>
        {salles.map((salle) => (
          <div key={salle.idSalle}>
            <p>{salle.nomSalle}</p>
            <p>Capacité : {salle.capaciteSalle} personnes</p>
          </div>
        ))}
      </div>
    </div>
  );
}
