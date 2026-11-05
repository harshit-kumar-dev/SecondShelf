import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureDatabaseSeeded } from '@/lib/seedDatabase';
import { NotificationModel } from '@/models/Notification';
import { serializeNotification } from '@/lib/serializers';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    await ensureDatabaseSeeded(false);

    const userId = request.nextUrl.searchParams.get('userId')?.trim() || 'usr_me_101';
    const docs = await NotificationModel.find({ userId })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    const notifications = docs.map((d) => serializeNotification(d));
    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return NextResponse.json({ notifications, unreadCount });
  } catch (error) {
    console.error('GET /api/notifications failed:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const userId = String(body.userId ?? 'usr_me_101').trim();

    if (body.markAll) {
      await NotificationModel.updateMany(
        { userId, isRead: false },
        { $set: { isRead: true } }
      );
    } else if (body.notificationId) {
      await NotificationModel.updateOne(
        { externalId: String(body.notificationId), userId },
        { $set: { isRead: true } }
      );
    }

    const docs = await NotificationModel.find({ userId })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    const notifications = docs.map((d) => serializeNotification(d));
    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return NextResponse.json({ notifications, unreadCount });
  } catch (error) {
    console.error('PATCH /api/notifications failed:', error);
    return NextResponse.json(
      { error: 'Failed to update notifications' },
      { status: 500 }
    );
  }
}
