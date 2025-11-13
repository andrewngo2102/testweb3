const BASE_URL = process.env.REACT_APP_API_URL + "/api";

const paymentService = {
  createPayment: async ({
    user_id,
    card_id,
    amount,
    description,
    transaction_type,
    user_OTP,
    signature,
  }) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Authentication failed. Please log in.");
      }

      const userData = JSON.parse(localStorage.getItem("userData"));
      // console.log("User Data from localStorage:", JSON.stringify(userData, null, 2));

      if (!userData?.card_id || !userData?.signature || !userData?.public_key) {
        console.error("Missing card data:", {
          card_id: userData?.card_id,
          signature: userData?.signature,
          public_key: userData?.public_key,
        });
        throw new Error(
          "Card information not found. Please register a card in your profile."
        );
      }

      const requestBody = {
        user_id,
        card_id,
        amount,
        description,
        transaction_type,
        user_OTP,
        ...(signature && { signature }),
      };

      console.log("Payment Request Data:", {
        url: `${BASE_URL}/process`,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: requestBody,
      });

      const response = await fetch(`${BASE_URL}/process`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create transaction.");
      }

      return data;
    } catch (error) {
      console.error("Payment Error:", error);
      throw new Error(error.message || "Error creating transaction.");
    }
  },
};

export default paymentService;
