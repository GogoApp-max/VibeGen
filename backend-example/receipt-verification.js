/**
 * Receipt verification endpoints for In-App Purchases
 *
 * This replaces the Stripe checkout endpoints with IAP receipt verification
 */

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Verify iOS Receipt
app.post("/verify-receipt", async (req, res) => {
  try {
    const {
      transactionReceipt,
      purchaseToken,
      userId,
      productId,
      orderId,
      packageName,
    } = req.body;

    if (!userId || !productId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Determine platform
    const isIOS = !!transactionReceipt;
    const isAndroid = !!purchaseToken;

    if (isIOS) {
      // Verify iOS receipt with Apple
      const verificationResult = await verifyIOSReceipt(transactionReceipt);

      if (verificationResult.valid) {
        // Update user subscription in your database
        await updateUserSubscription(userId, {
          productId,
          orderId,
          platform: "ios",
          status: "active",
          expiresAt: verificationResult.expiresAt,
        });

        res.json({ success: true, subscription: verificationResult });
      } else {
        res.status(400).json({ error: "Invalid receipt" });
      }
    } else if (isAndroid) {
      // Verify Android purchase with Google Play
      const verificationResult = await verifyAndroidPurchase(
        packageName,
        productId,
        purchaseToken
      );

      if (verificationResult.valid) {
        // Update user subscription in your database
        await updateUserSubscription(userId, {
          productId,
          orderId,
          platform: "android",
          status: "active",
          expiresAt: verificationResult.expiresAt,
        });

        res.json({ success: true, subscription: verificationResult });
      } else {
        res.status(400).json({ error: "Invalid purchase" });
      }
    } else {
      res.status(400).json({ error: "Missing receipt or purchase token" });
    }
  } catch (error) {
    console.error("Receipt verification error:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Verify iOS receipt with Apple App Store
 */
async function verifyIOSReceipt(receiptData) {
  const APPLE_SHARED_SECRET = process.env.APPLE_SHARED_SECRET;
  const isProduction = process.env.NODE_ENV === "production";

  // Try production first, then sandbox
  const verifyUrl = isProduction
    ? "https://buy.itunes.apple.com/verifyReceipt"
    : "https://sandbox.itunes.apple.com/verifyReceipt";

  try {
    const response = await fetch(verifyUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        "receipt-data": receiptData,
        password: APPLE_SHARED_SECRET,
      }),
    });

    const data = await response.json();

    // If production receipt is from sandbox, retry with sandbox
    if (data.status === 21007 && isProduction) {
      return await verifyIOSReceiptSandbox(receiptData);
    }

    if (data.status === 0) {
      // Valid receipt
      const latestReceipt = data.latest_receipt_info?.[0];
      return {
        valid: true,
        expiresAt: latestReceipt?.expires_date_ms
          ? new Date(parseInt(latestReceipt.expires_date_ms))
          : null,
        productId: latestReceipt?.product_id,
      };
    }

    return { valid: false, error: `Status: ${data.status}` };
  } catch (error) {
    console.error("iOS receipt verification error:", error);
    throw error;
  }
}

async function verifyIOSReceiptSandbox(receiptData) {
  const APPLE_SHARED_SECRET = process.env.APPLE_SHARED_SECRET;
  const response = await fetch(
    "https://sandbox.itunes.apple.com/verifyReceipt",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        "receipt-data": receiptData,
        password: APPLE_SHARED_SECRET,
      }),
    }
  );

  const data = await response.json();
  if (data.status === 0) {
    const latestReceipt = data.latest_receipt_info?.[0];
    return {
      valid: true,
      expiresAt: latestReceipt?.expires_date_ms
        ? new Date(parseInt(latestReceipt.expires_date_ms))
        : null,
      productId: latestReceipt?.product_id,
    };
  }
  return { valid: false, error: `Status: ${data.status}` };
}

/**
 * Verify Android purchase with Google Play
 */
async function verifyAndroidPurchase(packageName, productId, purchaseToken) {
  // You'll need to set up Google Play Developer API
  // See: https://developers.google.com/android-publisher/getting_started

  // For now, this is a placeholder
  // You need to:
  // 1. Set up Google Cloud project
  // 2. Enable Google Play Android Developer API
  // 3. Create service account
  // 4. Use googleapis library to verify purchases

  const { google } = require("googleapis");
  const auth = new google.auth.GoogleAuth({
    keyFile: process.env.GOOGLE_SERVICE_ACCOUNT_KEY, // Path to service account JSON
    scopes: ["https://www.googleapis.com/auth/androidpublisher"],
  });

  const androidPublisher = google.androidpublisher({
    version: "v3",
    auth,
  });

  try {
    const response = await androidPublisher.purchases.subscriptions.get({
      packageName,
      subscriptionId: productId,
      token: purchaseToken,
    });

    const expiryTime = parseInt(response.data.expiryTimeMillis);
    return {
      valid: true,
      expiresAt: new Date(expiryTime),
      productId: response.data.orderId,
    };
  } catch (error) {
    console.error("Android purchase verification error:", error);
    return { valid: false, error: error.message };
  }
}

/**
 * Update user subscription in database
 * TODO: Implement with your database (Supabase, etc.)
 */
async function updateUserSubscription(userId, subscriptionData) {
  // Example: Update Supabase
  // const { supabase } = require('./supabase');
  // await supabase
  //   .from('subscriptions')
  //   .upsert({
  //     user_id: userId,
  //     ...subscriptionData,
  //     updated_at: new Date().toISOString(),
  //   });

  console.log("Update subscription:", userId, subscriptionData);
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Receipt verification server running on port ${PORT}`);
  console.log(`Make sure to set APPLE_SHARED_SECRET in your .env file`);
});
