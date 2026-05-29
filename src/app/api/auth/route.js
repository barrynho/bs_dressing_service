import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const { action, email, password, name, phone } = body;

    if (action === 'google-login') {
      if (!email) {
        return NextResponse.json(
          { message: "Adresse email requise pour la connexion Google." },
          { status: 400 }
        );
      }

      let user = await db.getUserByEmail(email);
      if (!user) {
        // Create user if not exists
        user = await db.createUser({
          name: name || "Utilisateur Google",
          email,
          phone: "+241 77 62 09 12",
          password: "google_password_placeholder",
          role: "customer"
        });
      }

      return NextResponse.json({
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone || '',
          role: user.role
        }
      });
    }

    if (!email || !password) {
      return NextResponse.json(
        { message: "Adresse email et mot de passe requis." },
        { status: 400 }
      );
    }

    if (action === 'login') {
      const user = await db.getUserByEmail(email);
      if (!user || user.password !== password) {
        return NextResponse.json(
          { message: "Adresse email ou mot de passe incorrect." },
          { status: 401 }
        );
      }

      // Successful login
      return NextResponse.json({
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone || '',
          role: user.role
        }
      });
    } 
    
    if (action === 'register') {
      if (!name) {
        return NextResponse.json(
          { message: "Le nom complet est requis pour l'inscription." },
          { status: 400 }
        );
      }

      if (!phone) {
        return NextResponse.json(
          { message: "Le numéro de téléphone est requis pour l'inscription." },
          { status: 400 }
        );
      }

      const existingUser = await db.getUserByEmail(email);
      if (existingUser) {
        return NextResponse.json(
          { message: "Un utilisateur avec cet email existe déjà." },
          { status: 400 }
        );
      }

      const newUser = await db.createUser({ name, email, phone, password });
      return NextResponse.json({
        success: true,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          phone: newUser.phone,
          role: newUser.role
        }
      }, { status: 201 });
    }

    return NextResponse.json({ message: "Action invalide." }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { message: "Erreur d'authentification", error: error.message },
      { status: 500 }
    );
  }
}
