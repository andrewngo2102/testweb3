// utils/scoreHelpers.js
function evaluateAnswers(questions, userAnswers) {
  return questions.map((question) => {
    const userAnswer = userAnswers.find(
      (ans) => ans.question_id === question.question_id
    );
    return {
      question_id: question.question_id,
      user_answer: userAnswer?.answer || null,
      correct_answer: question.correct_answer,
      is_correct: userAnswer?.answer === question.correct_answer,
    };
  });
}

function countCorrect(evaluated) {
  return evaluated.filter((q) => q.is_correct).length;
}

function extractIncorrect(evaluated) {
  return evaluated.filter((q) => !q.is_correct).map((q) => q.question_id);
}

module.exports = { evaluateAnswers, countCorrect, extractIncorrect };
