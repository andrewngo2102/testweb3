const BASE_URL = process.env.REACT_APP_API_URL + "/api";
export const rechargeWithCode = async (rechargeData) => {
  try {
    const response = await fetch(`${BASE_URL}/recharge-codes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(rechargeData),
    });

    if (!response.ok) {
      throw new Error("Error creating recharge code");
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error("Error in rechargeWithCode:", error);
    return { success: false, error: error.message };
  }
};

export const redeemRechargeCode = async (code, userId) => {
  try {
    const response = await fetch(`${BASE_URL}/recharge-codes/redeem`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-ID": userId, // Gửi userId qua header
      },
      body: JSON.stringify({ code }),
    });

    if (!response.ok) {
      throw new Error("Error redeeming recharge code");
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error("Error in redeemRechargeCode:", error);
    return { success: false, error: error.message };
  }
};
