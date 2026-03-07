"use client";
import React, { useState, useEffect } from 'react';

interface Candidat {
  id: number | null;
  nom: string;
  prenom: string;
  adresse: string;
  age: string;
  niveau: string;
}

export default function GestionCandidats() {
  const [candidats, setCandidats] = useState<Candidat[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<Candidat>({ id: null, nom: '', prenom: '', adresse: '', age: '', niveau: '' });
  const [loading, setLoading] = useState(true);
  
  const [recherche, setRecherche] = useState("");

  const chargerCandidats = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/candidats');
      const data = await res.json();

      if (Array.isArray(data)) {
        setCandidats(data);
      } else {
        console.error("L'API n'a pas renvoyé un tableau:", data);
        setCandidats([]);
      }
    } catch (err) {
      console.error("Erreur de chargement", err);
      setCandidats([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chargerCandidats();
  }, []);

  const candidatsFiltrés = candidats.filter((c) =>
    `${c.nom} ${c.prenom}`.toLowerCase().includes(recherche.toLowerCase())
  );

  const handleSupprimer = async (id: number) => {
    if (confirm("Supprimer ce candidat ?")) {
      try {
        const res = await fetch(`/api/candidats?id=${id}`, { method: 'DELETE' });
        if (res.ok) chargerCandidats();
      } catch (err) {
        alert("Erreur lors de la suppression");
      }
    }
  };

  const enregistrer = async (e: React.FormEvent) => {
    e.preventDefault();
    const methode = form.id ? 'PUT' : 'POST';
    try {
      const res = await fetch('/api/candidats', {
        method: methode,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setIsModalOpen(false);
        chargerCandidats();
      }
    } catch (err) {
      alert("Erreur lors de l'enregistrement");
    }
  };

  return (
    <div className="p-10 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-center mb-10 text-gray-800">Gestion de candidats</h1>

      <div className="max-w-5xl mx-auto mb-6">
        <div className="relative">
          <input 
            type="text" 
            placeholder="Rechercher un candidat par nom ou prénom..." 
            className="w-full p-4 pl-12 rounded-lg border border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none transition"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
          <span className="absolute left-4 top-4 text-gray-400">🔍</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto bg-white shadow-xl rounded-lg overflow-hidden border border-gray-200">
        <table className="w-full text-left border-collapse">
          <thead className="bg-blue-700 text-white text-sm uppercase">
            <tr>
              <th className="p-4 border-b border-blue-800">ID</th>
              <th className="p-4 border-b border-blue-800">Nom & Prénom</th>
              <th className="p-4 border-b border-blue-800">Adresse</th>
              <th className="p-4 border-b border-blue-800">Âge</th>
              <th className="p-4 border-b border-blue-800">Niveau</th>
              <th className="p-4 text-center border-b border-blue-800">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="p-10 text-center text-gray-500 italic">Chargement des données...</td></tr>
            ) : candidatsFiltrés.length > 0 ? (
              // AJOUT DE 'index' DANS LE MAP
              candidatsFiltrés.map((c, index) => (
                <tr key={c.id} className="border-b last:border-0 hover:bg-blue-50 transition">
                  {/* AFFICHAGE DE L'INDEX + 1 POUR UNE SUITE LOGIQUE */}
                  <td className="p-4 text-gray-400 font-mono text-sm">#{index + 1}</td>
                  
                  <td className="p-4 font-medium text-gray-900">{c.nom} {c.prenom}</td>
                  <td className="p-4 text-gray-600">{c.adresse}</td>
                  <td className="p-4">{c.age} ans</td>
                  <td className="p-4">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold uppercase">
                      {c.niveau}
                    </span>
                  </td>
                  <td className="p-4 text-center whitespace-nowrap">
                    <button onClick={() => { setForm(c); setIsModalOpen(true); }} className="text-orange-500 hover:bg-orange-50 px-2 py-1 rounded mr-2 font-semibold transition">Modifier</button>
                    {/* ON UTILISE TOUJOURS c.id POUR LA SUPPRESSION RÉELLE */}
                    <button onClick={() => handleSupprimer(c.id!)} className="text-red-500 hover:bg-red-50 px-2 py-1 rounded font-semibold transition">Supprimer</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={6} className="p-10 text-center text-gray-400">Aucun candidat trouvé.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center mt-10">
        <button 
          onClick={() => { setForm({ id: null, nom: '', prenom: '', adresse: '', age: '', niveau: '' }); setIsModalOpen(true); }} 
          className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-full font-bold shadow-lg transition transform hover:scale-105"
        >
          + Ajouter un candidat
        </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form onSubmit={enregistrer} className="bg-white p-8 rounded-xl w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-6 text-gray-800 border-b pb-2">
              {form.id ? 'Modifier' : 'Ajouter'} un candidat
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-gray-500 mb-1">Nom</label>
                  <input type="text" required className="border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} />
                </div>
                <div className="flex flex-col">
                   <label className="text-xs font-bold text-gray-500 mb-1">Prénom</label>
                   <input type="text" required className="border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" value={form.prenom} onChange={e => setForm({...form, prenom: e.target.value})} />
                </div>
              </div>
              <div className="flex flex-col">
                <label className="text-xs font-bold text-gray-500 mb-1">Adresse</label>
                <input type="text" required className="border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" value={form.adresse} onChange={e => setForm({...form, adresse: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-gray-500 mb-1">Âge</label>
                  <input type="number" required className="border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" value={form.age} onChange={e => setForm({...form, age: e.target.value})} />
                </div>
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-gray-500 mb-1">Niveau d'étude</label>
                  <input type="text" required className="border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" value={form.niveau} onChange={e => setForm({...form, niveau: e.target.value})} />
                </div>
              </div>
            </div>
            <div className="flex justify-end mt-8 gap-4">
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:underline">Annuler</button>
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded font-bold shadow transition">Enregistrer</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}