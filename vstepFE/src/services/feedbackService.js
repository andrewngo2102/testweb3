import notificationService from "./notificationService";

const BASE_URL = process.env.REACT_APP_API_URL + "/api";

// Helper: Lấy token từ localStorage
const authHeader = () => {
  const token = localStorage.getItem("token");
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

const feedbackService = {
  // Lấy danh sách feedback của một learner
  getLearnerFeedbacks: async (learnerId) => {
    try {
      // Tạm thời lấy từ localStorage
      const allResults = JSON.parse(localStorage.getItem('practice_results') || '{}');
      const learnerFeedbacks = Object.entries(allResults)
        .filter(([key, value]) => key.endsWith(`_${learnerId}`) && value.feedback)
        .map(([key, value]) => ({
          _id: key,
          matching_id: value.matching_id,
          elite_id: value.feedback.elite_id,
          learner_id: learnerId,
          practice_results: value.practice_results,
          completed_materials: value.completed_materials,
          feedback: {
            comments: value.feedback.comments || [],
            suggestions: value.feedback.suggestions || []
          },
          created_at: value.feedback.created_at
        }));
      
      return learnerFeedbacks;
    } catch (error) {
      console.error("Error getting learner feedbacks:", error);
      throw error;
    }
  },

  // Lấy danh sách feedback của một Elite Partner
  getEliteFeedbacks: async (eliteId) => {
    try {
      // Tạm thời lấy từ localStorage
      const allResults = JSON.parse(localStorage.getItem('practice_results') || '{}');
      const eliteFeedbacks = Object.entries(allResults)
        .filter(([key, value]) => value.feedback && value.feedback.elite_id === eliteId)
        .map(([key, value]) => ({
          _id: key,
          matching_id: value.matching_id,
          elite_id: eliteId,
          learner_id: key.split('_')[1],
          practice_results: value.practice_results,
          completed_materials: value.completed_materials,
          feedback: {
            comments: value.feedback.comments || [],
            suggestions: value.feedback.suggestions || []
          },
          created_at: value.feedback.created_at
        }));
      
      return eliteFeedbacks;
    } catch (error) {
      console.error("Error getting elite feedbacks:", error);
      throw error;
    }
  },

  // Gửi feedback cho một bài làm
  submitFeedback: async (practiceId, learnerId, feedback) => {
    try {
      // Tạm thời lưu vào localStorage
      const allResults = JSON.parse(localStorage.getItem('practice_results') || '{}');
      const resultKey = `${practiceId}_${learnerId}`;
      
      if (!allResults[resultKey]) {
        throw new Error("Không tìm thấy kết quả bài làm để gửi feedback.");
      }

      const eliteId = localStorage.getItem('user_id');
      const matchingId = allResults[resultKey].matching_id;

      allResults[resultKey] = {
        ...allResults[resultKey],
        feedback: {
          comments: feedback.comments || [],
          suggestions: feedback.suggestions || [],
          elite_id: eliteId,
          created_at: new Date().toISOString()
        }
      };

      localStorage.setItem('practice_results', JSON.stringify(allResults));
      
      // Tạo notification cho learner
      await notificationService.createPracticeResultNotification(practiceId, learnerId, {
        section: allResults[resultKey].section || '',
        total_score: allResults[resultKey].total_score || 0,
        message: 'Bạn vừa nhận được feedback từ Elite Partner!'
      });
      
      return { success: true, message: "Feedback đã được gửi thành công" };
    } catch (error) {
      console.error("Error submitting feedback:", error);
      throw error;
    }
  },

  // Cập nhật feedback
  updateFeedback: async (practiceId, learnerId, feedback) => {
    try {
      // Tạm thời cập nhật trong localStorage
      const allResults = JSON.parse(localStorage.getItem('practice_results') || '{}');
      const resultKey = `${practiceId}_${learnerId}`;
      
      if (!allResults[resultKey]?.feedback) {
        throw new Error("Không tìm thấy feedback để cập nhật.");
      }

      allResults[resultKey] = {
        ...allResults[resultKey],
        feedback: {
          ...allResults[resultKey].feedback,
          comments: feedback.comments || [],
          suggestions: feedback.suggestions || [],
          updated_at: new Date().toISOString()
        }
      };

      localStorage.setItem('practice_results', JSON.stringify(allResults));
      return { success: true, message: "Feedback đã được cập nhật thành công" };
    } catch (error) {
      console.error("Error updating feedback:", error);
      throw error;
    }
  },

  // Xóa feedback
  deleteFeedback: async (practiceId, learnerId) => {
    try {
      // Tạm thời xóa trong localStorage
      const allResults = JSON.parse(localStorage.getItem('practice_results') || '{}');
      const resultKey = `${practiceId}_${learnerId}`;
      
      if (!allResults[resultKey]?.feedback) {
        throw new Error("Không tìm thấy feedback để xóa.");
      }

      delete allResults[resultKey].feedback;
      localStorage.setItem('practice_results', JSON.stringify(allResults));
      return { success: true, message: "Feedback đã được xóa thành công" };
    } catch (error) {
      console.error("Error deleting feedback:", error);
      throw error;
    }
  },

  // Lấy chi tiết một feedback
  getFeedbackDetail: async (practiceId, learnerId) => {
    try {
      // Tạm thời lấy từ localStorage
      const allResults = JSON.parse(localStorage.getItem('practice_results') || '{}');
      const resultKey = `${practiceId}_${learnerId}`;
      
      if (!allResults[resultKey]?.feedback) {
        throw new Error("Không tìm thấy feedback.");
      }

      return {
        _id: resultKey,
        matching_id: allResults[resultKey].matching_id,
        elite_id: allResults[resultKey].feedback.elite_id,
        learner_id: learnerId,
        practice_results: allResults[resultKey].practice_results,
        completed_materials: allResults[resultKey].completed_materials,
        feedback: allResults[resultKey].feedback,
        created_at: allResults[resultKey].feedback.created_at
      };
    } catch (error) {
      console.error("Error getting feedback detail:", error);
      throw error;
    }
  },

  // Tạm thời lưu feedback vào localStorage khi chưa có API
  saveFeedbackToLocalStorage: (practiceId, learnerId, feedback) => {
    try {
      const key = `${practiceId}_${learnerId}`;
      const existingResults = JSON.parse(localStorage.getItem('practice_results') || '{}');
      existingResults[key] = {
        ...existingResults[key],
        feedback
      };
      localStorage.setItem('practice_results', JSON.stringify(existingResults));
      return true;
    } catch (error) {
      console.error("Error saving feedback to localStorage:", error);
      return false;
    }
  },

  // Lấy feedback từ localStorage
  getFeedbackFromLocalStorage: (practiceId, learnerId) => {
    try {
      const key = `${practiceId}_${learnerId}`;
      const existingResults = JSON.parse(localStorage.getItem('practice_results') || '{}');
      return existingResults[key]?.feedback || null;
    } catch (error) {
      console.error("Error getting feedback from localStorage:", error);
      return null;
    }
  }
};

export default feedbackService; 