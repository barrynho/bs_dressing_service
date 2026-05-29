import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/orders - Fetch orders (All for admin, or by userEmail query parameter)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (email) {
      const userOrders = await db.getOrdersByUser(email);
      return NextResponse.json(userOrders);
    }

    // No email provided, return all orders (Admin view)
    const allOrders = await db.getOrders();
    return NextResponse.json(allOrders);
  } catch (error) {
    return NextResponse.json(
      { message: "Erreur de chargement des commandes", error: error.message },
      { status: 500 }
    );
  }
}

// POST /api/orders - Create a new order
export async function POST(request) {
  try {
    const body = await request.json();

    if (!body.items || body.items.length === 0 || !body.shippingAddress) {
      return NextResponse.json(
        { message: "Panier vide ou adresse manquante" },
        { status: 400 }
      );
    }

    const createdOrder = await db.createOrder(body);
    return NextResponse.json({ success: true, order: createdOrder }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: "Erreur lors de la commande", error: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/orders - Update order status (Admin operation)
export async function PUT(request) {
  try {
    const body = await request.json();
    const { id, status, deliveryStatus } = body;

    if (!id) {
      return NextResponse.json({ message: "ID de commande manquant" }, { status: 400 });
    }

    const updated = await db.updateOrder(id, { status, deliveryStatus });
    if (!updated) {
      return NextResponse.json({ message: "Commande non trouvée" }, { status: 404 });
    }

    return NextResponse.json({ success: true, order: updated });
  } catch (error) {
    return NextResponse.json(
      { message: "Erreur de mise à jour de la commande", error: error.message },
      { status: 500 }
    );
  }
}
