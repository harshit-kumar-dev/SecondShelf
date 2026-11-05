import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ensureDatabaseSeeded } from '@/lib/seedDatabase';
import { EnquiryModel } from '@/models/Enquiry';
import { ProductModel } from '@/models/Product';
import { NotificationModel } from '@/models/Notification';
import { UserModel } from '@/models/User';
import { serializeEnquiry } from '@/lib/serializers';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    await ensureDatabaseSeeded(false);

    const userId = request.nextUrl.searchParams.get('userId')?.trim();

    const filter = userId
      ? { $or: [{ sellerId: userId }, { buyerId: userId }] }
      : {};

    const enquiryDocs = await EnquiryModel.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    const productIds = Array.from(
      new Set(enquiryDocs.map((e) => String(e.productId)))
    );
    const productDocs = await ProductModel.find({
      externalId: { $in: productIds },
    }).lean();

    const productMap = new Map(
      productDocs.map((p) => [
        String(p.externalId),
        {
          status: p.status,
          isDeactivated: Boolean(p.isDeactivated),
          deleted: false,
        },
      ])
    );

    const enquiries = enquiryDocs.map((doc) => {
      const meta = productMap.get(String(doc.productId)) ?? { deleted: true };
      return serializeEnquiry(doc, meta);
    });

    return NextResponse.json({ enquiries });
  } catch (error) {
    console.error('GET /api/enquiries failed:', error);
    return NextResponse.json(
      { error: 'Failed to fetch enquiries' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const productId = String(body.productId ?? '').trim();
    const buyerId = String(body.buyerId ?? 'usr_me_101').trim();
    const message = String(body.message ?? '').trim();
    const offerPrice =
      body.offerPrice !== undefined && body.offerPrice !== null && body.offerPrice !== ''
        ? Math.max(0, Number(body.offerPrice))
        : undefined;

    if (!productId || !message) {
      return NextResponse.json(
        { error: 'Product and message are required.' },
        { status: 400 }
      );
    }

    const [product, buyer] = await Promise.all([
      ProductModel.findOne({ externalId: productId }),
      UserModel.findOne({ userId: buyerId }).lean(),
    ]);

    if (!product) {
      return NextResponse.json({ error: 'Listing not found.' }, { status: 404 });
    }

    if (product.isDeactivated || product.status === 'Sold') {
      return NextResponse.json(
        { error: 'This listing is no longer available for enquiries.' },
        { status: 400 }
      );
    }

    if (product.sellerId === buyerId) {
      return NextResponse.json(
        { error: 'You cannot submit an enquiry on your own listing.' },
        { status: 400 }
      );
    }

    const buyerName = buyer?.name || String(body.buyerName ?? 'Campus Student');
    const buyerEmail = buyer?.email || String(body.buyerEmail ?? 'student@campus.edu');
    const externalId = `enq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    const offerSummary =
      offerPrice !== undefined ? ` with offer ₹${offerPrice}` : '';

    const created = await EnquiryModel.create({
      externalId,
      productId: product.externalId,
      productTitle: product.title,
      productPrice: product.price,
      buyerId,
      buyerName,
      buyerEmail,
      sellerId: product.sellerId,
      sellerName: product.sellerName,
      message,
      offerPrice,
      status: 'Pending',
      history: [
        {
          status: 'Pending',
          note: `Enquiry submitted${offerSummary}`,
          actorName: buyerName,
          timestamp: new Date(),
        },
      ],
    });

    product.history.push({
      action: 'Enquiry Received',
      details: `${buyerName} sent an enquiry${offerSummary}`,
      timestamp: new Date(),
    });
    await product.save();

    await NotificationModel.create({
      externalId: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: product.sellerId,
      type: 'ENQUIRY_RECEIVED',
      title: `New enquiry on ${product.title}`,
      message: `${buyerName}${offerSummary ? ` offered ₹${offerPrice}` : ' sent a message'}: "${message.slice(0, 90)}"`,
      enquiryId: externalId,
      productId: product.externalId,
      isRead: false,
    });

    return NextResponse.json(
      {
        enquiry: serializeEnquiry(created, {
          status: product.status,
          isDeactivated: product.isDeactivated,
          deleted: false,
        }),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/enquiries failed:', error);
    return NextResponse.json(
      { error: 'Failed to submit enquiry' },
      { status: 500 }
    );
  }
}
