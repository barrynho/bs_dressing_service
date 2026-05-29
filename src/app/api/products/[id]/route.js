import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// PUT /api/products/[id] - Update a product
export async function PUT(request, { params }) {
  try {
    const resolvedParams = await params;
    const id = resolvedParams.id;
    const body = await request.json();
    
    const updated = await db.updateProduct(id, body);
    if (!updated) {
      return NextResponse.json({ message: "Produit non trouvé" }, { status: 404 });
    }
    
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { message: "Erreur lors de la mise à jour du produit", error: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/products/[id] - Delete a product
export async function DELETE(request, { params }) {
  try {
    const resolvedParams = await params;
    const id = resolvedParams.id;
    
    const success = await db.deleteProduct(id);
    if (!success) {
      return NextResponse.json({ message: "Produit non trouvé" }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, message: "Produit supprimé avec succès" });
  } catch (error) {
    return NextResponse.json(
      { message: "Erreur lors de la suppression du produit", error: error.message },
      { status: 500 }
    );
  }
}
