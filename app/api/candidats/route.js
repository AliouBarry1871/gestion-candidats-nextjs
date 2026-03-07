import { db } from '../../lib/db'; 
import { NextResponse } from 'next/server';

// GET : Liste des candidats
export async function GET() {
  try {
    const [rows] = await db.execute('SELECT * FROM candidats ORDER BY id DESC');
    
    // SÉCURITÉ : On s'assure que c'est toujours un tableau, même vide
    return NextResponse.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error("Erreur GET:", error);
    return NextResponse.json([], { status: 500 }); // Retourne un tableau vide en cas d'erreur
  }
}

// POST : Ajouter un candidat
export async function POST(request) {
  try {
    const { nom, prenom, adresse, age, niveau } = await request.json();
    const query = 'INSERT INTO candidats (nom, prenom, adresse, age, niveau) VALUES (?, ?, ?, ?, ?)';
    const [result] = await db.execute(query, [nom, prenom, adresse, age, niveau]);
    return NextResponse.json({ id: result.insertId }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT : Modifier un candidat (IL MANQUAIT CETTE PARTIE !)
export async function PUT(request) {
  try {
    const { id, nom, prenom, adresse, age, niveau } = await request.json();
    const query = 'UPDATE candidats SET nom = ?, prenom = ?, adresse = ?, age = ?, niveau = ? WHERE id = ?';
    await db.execute(query, [nom, prenom, adresse, age, niveau, id]);
    return NextResponse.json({ message: 'Candidat mis à jour' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE : Supprimer un candidat
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: "ID manquant" }, { status: 400 });
    
    await db.execute('DELETE FROM candidats WHERE id = ?', [id]);
    return NextResponse.json({ message: 'Candidat supprimé' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}