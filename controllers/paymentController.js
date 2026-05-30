import midtransService from "../services/midtransService.js";
import Order from "../models/Order.js";
import emailService from "../services/emailService.js";

export const createPayment = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const {orderId, items, amount, customerName, customerEmail, customerPhone} =
      req.body;

    // 1. create order in db with status pending
    const orderData = {
      orderId: orderId,
      user: userId,
      items: items.map(item => ({
        product: item.id || item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      totalAmount: amount,
      status: "pending",
      customerDetails: {
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
      },
    };

    // 2. save order to db
    let order = await Order.findOne({orderId});
    if (order) {
      Object.assign(order, orderData);
      await order.save();
    } else {
      order = await Order.create(orderData);
    }

    console.log(`Order saved: ${orderId}`);

    const result = await midtransService.createTransaction(req.body);
    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

export const handleMidtransNotification = async (req, res, next) => {
  try {
    console.log("Webhook received from Midtrans");
    console.log("Full webhook body:", JSON.stringify(req.body, null, 2));

    const notification = req.body;
    // 1. verify signature
    const verificationResult =
      await midtransService.handleNotification(notification);
    if (!verificationResult.success) {
      console.error(verificationResult.message);
      return res
        .status(403)
        .json({success: false, message: verificationResult.message});
    }

    // 2. update order status in db
    const order = await Order.findOne({orderId: verificationResult.orderId});

    // Still return success to Midtrans even if order not found
    // (to prevent Midtrans from retrying)
    if (!order) {
      console.error("Order not found:", verificationResult.orderId);
      return res
        .status(200)
        .json({success: true, message: "Webhook received but order not found"});
    }

    // 3. update status
    const wasPaid = order.status === "paid";
    order.status = verificationResult.status;
    order.transactionStatus = verificationResult.transactionStatus;
    order.midtransData = {
      transactionId:
        verificationResult.transactionId || order.midtransData?.transactionId,
      statusCode: notification.status_code || order.midtransData?.statusCode,
      grossAmount: Number(
        verificationResult.grossAmount || order.midtransData?.grossAmount,
      ),
      paymentType: verificationResult.paymentType,
      transactionTime: notification.transaction_time
        ? new Date(notification.transaction_time)
        : order.midtransData?.transactionTime || new Date(),
      settlementTime: notification.settlement_time
        ? new Date(notification.settlement_time)
        : order.midtransData?.settlementTime,
    };
    await order.save();

    // 4. send email notification (if paid)

    if (!wasPaid && order.status === "paid") {
      await emailService.sendPaymentConfirmation(order);
    }

    // 5. return ok to midtrans
    return res.json({success: true, message: "Notification processed"});
  } catch (error) {
    next(error);
  }
};
