import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureDatabaseSeeded } from '@/lib/seedDatabase';
import { UserModel } from '@/models/User';
import { ProductModel } from '@/models/Product';
import { serializeUser } from '@/lib/serializers';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    await ensureDatabaseSeeded(false);

    const userId = request.nextUrl.searchParams.get('userId')?.trim();

    if (userId) {
      const userDoc = await UserModel.findOne({ userId }).lean();
      if (!userDoc) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      return NextResponse.json({ user: serializeUser(userDoc) });
    }

    const userDocs = await UserModel.find({}).sort({ createdAt: 1 }).lean();
    return NextResponse.json({
      users: userDocs.map((u) => serializeUser(u)),
    });
  } catch (error) {
    console.error('GET /api/users failed:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user profiles' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const userId = String(body.userId ?? 'usr_me_101').trim();
    const user = await UserModel.findOne({ userId });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const previousName = user.name;

    if (typeof body.name === 'string' && body.name.trim()) {
      user.name = body.name.trim();
    }
    if (typeof body.email === 'string' && body.email.trim()) {
      user.email = body.email.trim();
    }
    if (typeof body.college === 'string' && body.college.trim()) {
      user.college = body.college.trim();
    }
    if (typeof body.department === 'string') {
      user.department = body.department.trim();
    }
    if (typeof body.phone === 'string') {
      user.phone = body.phone.trim();
    }
    if (typeof body.bio === 'string') {
      user.bio = body.bio.trim();
    }
    if (typeof body.avatarUrl === 'string') {
      user.avatarUrl = body.avatarUrl.trim();
    }

    if (body.contactPreferences && typeof body.contactPreferences === 'object') {
      user.contactPreferences = {
        preferredMethod:
          body.contactPreferences.preferredMethod ??
          user.contactPreferences?.preferredMethod ??
          'In-App Enquiry',
        meetupSpot:
          body.contactPreferences.meetupSpot ??
          user.contactPreferences?.meetupSpot ??
          'Main Library Entrance',
        availableHours:
          body.contactPreferences.availableHours ??
          user.contactPreferences?.availableHours ??
          'Weekdays 10:00 AM - 6:00 PM',
        showEmail:
          typeof body.contactPreferences.showEmail === 'boolean'
            ? body.contactPreferences.showEmail
            : user.contactPreferences?.showEmail ?? true,
        showPhone:
          typeof body.contactPreferences.showPhone === 'boolean'
            ? body.contactPreferences.showPhone
            : user.contactPreferences?.showPhone ?? false,
      };
    }

    await user.save();

    if (user.name !== previousName) {
      await ProductModel.updateMany(
        { sellerId: userId },
        { $set: { sellerName: user.name } }
      );
    }

    return NextResponse.json({ user: serializeUser(user) });
  } catch (error) {
    console.error('PATCH /api/users failed:', error);
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}
