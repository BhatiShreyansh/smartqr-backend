import admin from 'firebase-admin';

// We initialize Firebase Admin with just the projectId.
// This is sufficient for verifying ID tokens, which is all our backend needs!
// It avoids the need for a Service Account JSON key, which can be blocked by org policies.
admin.initializeApp({
  projectId: "shoppingqr-94bb1", // From the user's frontend config
});

export default admin;
