const BASE_URL_ADMIN = process.env.REACT_APP_API_URL_ADMIN + "/v1/api";
const BASE_URL_USER = process.env.REACT_APP_API_URL + "/api";

const practiceMaterialService = {
  submitPracticeMaterial: async (
    materialData,
    token,
    userId,
    { isAdmin = false } = {}
  ) => {
    try {
      const baseUrl = isAdmin ? BASE_URL_ADMIN : BASE_URL_USER;
      const endpoint = isAdmin
        ? "/practiceMaterial-user/"
        : "/practice-materials/submit";

      // Log the data being sent
      console.log(
        "Submitting material data:",
        JSON.stringify(materialData, null, 2)
      );

      const response = await fetch(`${baseUrl}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "X-User-ID": userId,
        },
        body: JSON.stringify(materialData),
      });

      console.log("Response Status:", response.status);

      // Handle errors
      if (!response.ok) {
        const contentType = response.headers.get("Content-Type");
        let errorMessage = `Error: ${response.status}`;

        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          console.error("Error details:", errorData);
          errorMessage = errorData.message || errorMessage;
        } else {
          const text = await response.text();
          console.error("Non-JSON Response:", text);
          errorMessage = `Unexpected response: ${text.slice(0, 100)}...`;
        }
        throw new Error(errorMessage);
      }

      // Validate JSON response
      const contentType = response.headers.get("Content-Type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON Response:", text);
        throw new Error(
          `Expected JSON, but received ${
            contentType || "unknown content type"
          }. Response: ${text.slice(0, 100)}...`
        );
      }

      const responseData = await response.json();
      console.log("Response Data:", responseData);
      return responseData;
    } catch (error) {
      console.error("Submit Error:", error);
      throw error;
    }
  },
};

export default practiceMaterialService;
