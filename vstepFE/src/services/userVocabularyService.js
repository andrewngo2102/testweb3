const BASE_URL = process.env.REACT_APP_API_URL + "/api";

const userVocabularyService = {
  getUserVocabulary: async (userId, token) => {
    const apiUrl = `${BASE_URL}/vocab/${userId}`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Error: ${response.status}`);
    }
    const data = await response.json();
    return data.data;
  },
  updateUserVocabulary: async (docId, newWordArray, token) => {
    const apiUrl = `${BASE_URL}/vocab/${docId}`;
    const response = await fetch(apiUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ word: newWordArray }),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Error: ${response.status}`);
    }
    const data = await response.json();
    return data.data;
  },
};

export default userVocabularyService; 