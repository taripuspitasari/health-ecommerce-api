import axios from "axios";
import crypto from "crypto";

class MidtransService {
  constructor() {
    this.serverKey = process.env.MIDTRANS_SERVER_KEY;
    this.clientKey = process.env.MIDTRANS_CLIENT_KEY;
    this.isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";

    // snap api url (sandbox vs production)
    this.snapURL = this.isProduction
      ? "https://app.midtrans.com/snap/v1/transactions"
      : "https://app.sandbox.midtrans.com/snap/v1/transactions";
  }

  async createTransaction(orderData) {
    try {
      // build midtrans parameter
      const parameter = {
        transaction_details: {
          order_id: orderData.orderId,
          gross_amount: orderData.amount,
        },
        customer_details: {
          first_name: orderData.customerName,
          email: orderData.customerEmail,
          phone: orderData.customerPhone,
        },
        item_details: orderData.items.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
      };

      // create authorization header (base64 encode server key)
      const authString = Buffer.from(`${this.serverKey}:`).toString("base64");

      // call midtrans snap api
      const response = await axios.post(this.snapURL, parameter, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${authString}`,
        },
        timeout: 15000,
      });

      return {
        success: true,
        token: response.data.token, // payment token for fe
        redirectUrl: response.data.redirect_url,
      };
    } catch (error) {
      console.error("Midtrans Error:", error.response?.data || error.message);

      return {
        success: false,
        message: "Failed to create payment transaction",
        error: error.response?.data?.error_messages || error.message,
      };
    }
  }

  verifySignatureKey(orderId, statusCode, grossAmount, serverKey) {
    // midtrans signature: SHA512(order_id + status_code + gross_amount + server_key)
    const signatureString = `${orderId}${statusCode}${grossAmount}${serverKey}`;
    return crypto.createHash("sha512").update(signatureString).digest("hex");
  }

  handleNotification(notification) {
    // verify signature untuk security
    const calculatedSignature = this.verifySignatureKey(
      notification.order_id,
      notification.status_code,
      notification.gross_amount,
      this.serverKey,
    );

    if (calculatedSignature !== notification.signature_key) {
      return {
        success: false,
        message: "Invalid signature - possible fraud attempt!",
      };
    }

    // parse transaction status
    const transactionStatus = notification.transaction_status;
    const fraudStatus = notification.fraud_status;

    let orderStatus;

    if (transactionStatus === "capture") {
      orderStatus = fraudStatus === "accept" ? "paid" : "failed";
    } else if (transactionStatus === "settlement") {
      orderStatus = "paid";
    } else if (transactionStatus === "pending") {
      orderStatus = "pending";
    } else if (
      transactionStatus === "refund" ||
      transactionStatus === "partial_refund"
    ) {
      orderStatus = "cancelled";
    } else if (
      transactionStatus === "deny" ||
      transactionStatus === "cancel" ||
      transactionStatus === "expire"
    ) {
      orderStatus = "failed";
    }

    return {
      success: true,
      orderId: notification.order_id,
      transactionId: notification.transaction_id,
      status: orderStatus,
      paymentType: notification.payment_type,
      grossAmount: notification.gross_amount,
      transactionStatus: notification.transaction_status,
    };
  }
}

export default new MidtransService();
