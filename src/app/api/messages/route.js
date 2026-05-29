import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/messages - Save contact message
export async function POST(request) {
  try {
    const body = await request.json();
    
    if (!body.name || !body.email || !body.message) {
      return NextResponse.json(
        { message: "Nom, email et message obligatoires" },
        { status: 400 }
      );
    }

    const newMessage = await db.createMessage(body);
    return NextResponse.json({ success: true, message: newMessage }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: "Erreur lors de l'enregistrement du message", error: error.message },
      { status: 500 }
    );
  }
}

// GET /api/messages - Fetch messages (Admin only logic)
export async function GET() {
  try {
    const messages = await db.getMessages();
    return NextResponse.json(messages);
  } catch (error) {
    return NextResponse.json(
      { message: "Erreur lors du chargement des messages", error: error.message },
      { status: 500 }
    );
  }
}
