import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/products - Fetch all products
export async function GET() {
  try {
    const products = await db.getProducts();
    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json(
      { message: "Erreur lors du chargement des produits", error: error.message },
      { status: 500 }
    );
  }
}

// POST /api/products - Create a new product (Admin only logic check is visual/simulated here)
export async function POST(request) {
  try {
    const body = await request.json();
    
    // Simple validation
    if (!body.name || !body.category || !body.price) {
      return NextResponse.json(
        { message: "Champs obligatoires manquants : nom, catégorie, prix." },
        { status: 400 }
      );
    }

    const newProduct = await db.createProduct(body);
    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: "Erreur lors de la création du produit", error: error.message },
      { status: 500 }
    );
  }
}
