import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { EnquiryModel } from '@/models/Enquiry';
import { ProductModel } from '@/models/Product';
import { NotificationModel } from '@/models/Notification';
import { serializeEnquiry } from '@/lib/serializers';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await context.params;
    const body = await request.json();

    const status = body.status as 'Accepted' | 'Rejected';
    const sellerResponse = String(body.sellerResponse ?? '').trim();
    const reserveListing = Boolean(body.reserveListing);

    if (status !== 'Accepted' && status !== 'Rejected') {
      return NextResponse.json(
        { error: 'Invalid status. Must be Accepted or Rejected.' },
        { status: 400 }
      );
    }

    const enquiry = await EnquiryModel.findOne({ externalId: id });
    if (!enquiry) {
      return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
    }

    enquiry.status = status;
    if (sellerResponse) {
      enquiry.sellerResponse = sellerResponse;
    }

    const historyNote = sellerResponse
      ? sellerResponse
      : status === 'Accepted'
      ? `Seller accepted the enquiry${enquiry.offerPrice !== undefined ? ` (₹${enquiry.offerPrice})` : ''}`
      : 'Seller declined the offer';

    enquiry.history.push({
      status,
      note: historyNote,
      actorName: enquiry.sellerName || 'Seller',
      timestamp: new Date(),
    });

    await enquiry.save();

    const product = await ProductModel.findOne({ externalId: enquiry.productId });
    if (product && status === 'Accepted' && reserveListing && product.status === 'Available') {
      product.status = 'Reserved';
      product.history.push({
        action: 'Status Updated',
        details: `Marked as Reserved after accepting ${enquiry.buyerName}'s offer`,
        timestamp: new Date(),
      });
      await product.save();
    }

    await NotificationModel.create({
      externalId: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      userId: enquiry.buyerId,
      type: status === 'Accepted' ? 'ENQUIRY_ACCEPTED' : 'ENQUIRY_REJECTED',
      title: `Your enquiry on ${enquiry.productTitle} was ${status.toLowerCase()}`,
      message: sellerResponse
        ? `Seller replied: "${sellerResponse}"`
        : status === 'Accepted'
        ? `${enquiry.sellerName || 'The seller'} accepted your offer${enquiry.offerPrice !== undefined ? ` of ₹${enquiry.offerPrice}` : ''}.`
        : `${enquiry.sellerName || 'The seller'} declined your offer.`,
      enquiryId: enquiry.externalId,
      productId: enquiry.productId,
      isRead: false,
    });

    return NextResponse.json({
      enquiry: serializeEnquiry(enquiry, product
        ? {
            status: product.status,
            isDeactivated: product.isDeactivated,
            deleted: false,
          }
        : { deleted: true }),
    });
  } catch (error) {
    console.error('PATCH /api/enquiries/[id] failed:', error);
    return NextResponse.json(
      { error: 'Failed to update enquiry' },
      { status: 500 }
    );
  }
}
