const BASE_URL = process.env.REACT_APP_API_URL + "/api";

const authHeader = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

const vocabularyService = {
  // Save or update vocabulary
  saveVocabulary: async (vocabularyData) => {
    try {
      const response = await fetch(`${BASE_URL}/vocab/save`, {
        method: "POST",
        headers: authHeader(),
        body: JSON.stringify(vocabularyData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || `Error: ${response.status}`;
        throw new Error(errorMessage);
      }

      const vocabularyList = await response.json();
      return vocabularyList.data; // Return data property from response
    } catch (error) {
      throw new Error(
        error.message || "Could not save vocabulary. Please try again."
      );
    }
  },

  // Get user's vocabulary list
  getUserVocabulary: async (userID) => {
    try {
      const response = await fetch(`${BASE_URL}/vocab/${userID}`, {
        method: "GET",
        headers: authHeader(),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || `Error: ${response.status}`;
        throw new Error(errorMessage);
      }

      const vocabularyList = await response.json();
      return vocabularyList.data; // Return data property from response
    } catch (error) {
      throw new Error(
        error.message || "Could not fetch vocabulary list. Please try again."
      );
    }
  },


  // Delete vocabulary by userID and word
  deleteVocabulary: async (userID, word) => {
    try {
      const response = await fetch(`${BASE_URL}/vocab/delete`, {
        method: "DELETE",
        headers: authHeader(),
        body: JSON.stringify({ userID, word }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || `Error: ${response.status}`;
        throw new Error(errorMessage);
      }

      const responseData = await response.json();
      return responseData;
    } catch (error) {
      throw new Error(
        error.message || "Could not delete vocabulary. Please try again."
      );
    }
  },

};

export default vocabularyService;