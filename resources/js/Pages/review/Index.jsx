import { usePage } from "@inertiajs/react";
import { useState, useEffect } from "react";

export default function ReviewTable() {
  const { reviews: initialReviews } = usePage().props;
  const [reviews, setReviews] = useState(initialReviews || []);

  useEffect(() => {
    fetch("/admin/reviews")
      .then((res) => res.json())
      .then((data) => setReviews(data));
  }, []);

  const deleteReview = (id) => {
    if (!confirm("Supprimer cet avis ?")) return;

    fetch(`/admin/reviews/${id}`, {
      method: "DELETE",
      headers: {
        "X-CSRF-TOKEN": document
          .querySelector('meta[name="csrf-token"]')
          .getAttribute("content"),
      },
    })
      .then((res) => res.json())
      .then(() => {
        setReviews(reviews.filter((r) => r.id !== id));
      });
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ marginBottom: "1.5rem" }}>Gestion des avis</h1>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
        }}
      >
        <thead>
          <tr style={{ background: "#f5f5f5" }}>
            <th style={thStyle}>Utilisateur</th>
            <th style={thStyle}>Produit</th>
            <th style={thStyle}>Note</th>
            <th style={thStyle}>Commentaire</th>
            <th style={thStyle}>Validation</th>
            <th style={thStyle}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {reviews.map((r) => (
            <tr key={r.id} style={{ borderBottom: "1px solid #eee" }}>
              <td style={tdStyle}>{r.user?.name}</td>
              <td style={tdStyle}>{r.produit?.nom}</td>
              <td style={tdStyle}>{r.rating}</td>
              <td style={tdStyle}>{r.comment}</td>
              <td style={tdStyle}>{r.validation ? "✅" : "⏳"}</td>
              <td style={tdStyle}>
                <button
                  onClick={() => deleteReview(r.id)}
                  style={{
                    background: "red",
                    color: "white",
                    border: "none",
                    padding: "5px 10px",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const thStyle = {
  padding: "0.75rem",
  textAlign: "left",
  borderBottom: "2px solid #ddd",
  fontWeight: "bold",
};

const tdStyle = {
  padding: "0.75rem",
  borderBottom: "1px solid #ddd",
};
