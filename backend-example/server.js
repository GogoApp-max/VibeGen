/**
 * Example Express.js backend server for IAP receipt verification
 *
 * This replaces the Stripe implementation with In-App Purchase receipt verification
 *
 * To use this:
 * 1. Install dependencies: npm install express cors dotenv googleapis
 * 2. Create .env file with:
 *    - APPLE_SHARED_SECRET=your_apple_shared_secret
 *    - GOOGLE_SERVICE_ACCOUNT_KEY=path/to/service-account.json
 * 3. Run: node receipt-verification.js
 * 4. Update EXPO_PUBLIC_BACKEND_URL in your app's .env to point to this server
 *
 * NOTE: This file is kept for reference. Use receipt-verification.js instead.
 */

// This file is deprecated - use receipt-verification.js instead
// Keeping for reference only

const app = express();
app.use(cors());
app.use(express.json());

// Create Checkout Session
app.post("/create-checkout-session", async (req, res) => {
  try {
    const { priceId, userId, planId, billingPeriod } = req.body;

    if (!priceId || !userId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url:
        "vibegen://subscription-success?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: "vibegen://subscription-cancel",
      client_reference_id: userId,
      metadata: {
        userId,
        planId,
        billingPeriod,
      },
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error("Error creating checkout session:", error);
    res.status(500).json({ error: error.message });
  }
});

// Create Customer Portal Session (for managing subscriptions)
app.post("/create-portal-session", async (req, res) => {
  try {
    const { customerId } = req.body;

    if (!customerId) {
      return res.status(400).json({ error: "Missing customerId" });
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: "vibegen://subscription-portal",
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error("Error creating portal session:", error);
    res.status(500).json({ error: error.message });
  }
});

// Webhook endpoint (for handling Stripe events)
app.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err) {
      console.error("Webhook signature verification failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object;
        // Handle successful subscription creation
        console.log("Subscription created:", session.client_reference_id);
        // TODO: Update user subscription status in your database
        break;

      case "customer.subscription.updated":
        const subscription = event.data.object;
        // Handle subscription update
        console.log("Subscription updated:", subscription.id);
        // TODO: Update subscription status in your database
        break;

      case "customer.subscription.deleted":
        const deletedSubscription = event.data.object;
        // Handle subscription cancellation
        console.log("Subscription cancelled:", deletedSubscription.id);
        // TODO: Update subscription status in your database
        break;

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  }
);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Make sure to set STRIPE_SECRET_KEY in your .env file`);
});
