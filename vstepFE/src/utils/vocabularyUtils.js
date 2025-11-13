export const validate = (formData) => {
  const newErrors = {};
  let hasErrors = false;

  if (formData.word.length === 0) {
    newErrors.word = "At least one main word is required";
    hasErrors = true;
  } else {
    formData.word.forEach((entry, index) => {
      if (!entry.word.trim()) {
        newErrors[`word_${index}`] = "Word cannot be empty";
        hasErrors = true;
      }
    });
  }

  ["family_word", "synonyms", "antonyms"].forEach((arrayName) => {
    formData[arrayName].forEach((entry, index) => {
      if (!entry.word.trim()) {
        newErrors[`${arrayName}_${index}`] = "Word cannot be empty";
        hasErrors = true;
      }
    });
  });

  return { errors: newErrors, isValid: !hasErrors };
};

export const cleanData = (formData, userId) => {
  return {
    userID: userId,
    word: formData.word
      .filter((entry) => entry.word.trim())
      .map((entry) => ({
        word: entry.word.trim(),
        partOfSpeech: entry.partOfSpeech || "",
        translation: entry.translation || "",
        exampleSentences: (entry.exampleSentences || []).filter((s) => s.trim()),
      })),
    family_word: formData.family_word
      .filter((entry) => entry.word.trim())
      .map((entry) => ({
        word: entry.word.trim(),
        partOfSpeech: entry.partOfSpeech || "",
        translation: entry.translation || "",
        exampleSentences: (entry.exampleSentences || []).filter((s) => s.trim()),
      })),
    synonyms: formData.synonyms
      .filter((entry) => entry.word.trim())
      .map((entry) => ({
        word: entry.word.trim(),
        partOfSpeech: entry.partOfSpeech || "",
        translation: entry.translation || "",
        exampleSentences: (entry.exampleSentences || []).filter((s) => s.trim()),
      })),
    antonyms: formData.antonyms
      .filter((entry) => entry.word.trim())
      .map((entry) => ({
        word: entry.word.trim(),
        partOfSpeech: entry.partOfSpeech || "",
        translation: entry.translation || "",
        exampleSentences: (entry.exampleSentences || []).filter((s) => s.trim()),
      })),
  };
};