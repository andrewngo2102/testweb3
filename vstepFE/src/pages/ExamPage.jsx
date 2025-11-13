import React, { useEffect, useState } from "react";
import { testService, userTestService } from "../services/testService";
import ReadingTest from "../components/loadingTest/ReadingExam";
import ListeningTest from "../components/loadingTest/ListeningExam";
import Swal from "sweetalert2";
import "../assets/styles/ExamPage.css";
import { useNavigate } from "react-router-dom";
import ExamInstructions from "../components/loadingTest/ExamInstructions";

const ExamPage = () => {
  const [loading, setLoading] = useState(true);
  const [selectedTest, setSelectedTest] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    document.body.classList.add("exam-full-screen");
    const fetchAndSelectTest = async () => {
      try {
        const result = await testService.getAllTests();
        const tests = result.tests || result;

        const validTests = tests.filter((test) => {
          if (test.test_type === "reading") {
            return (
              test.passages &&
              test.passages.reduce((sum, p) => sum + p.questions.length, 0) >=
                10
            );
          } else if (test.test_type === "listening") {
            return test.questions && test.questions.length >= 10;
          }
          return false;
        });

        if (validTests.length === 0) throw new Error("No suitable test available.");

        const randomTest =
          validTests[Math.floor(Math.random() * validTests.length)];
        setSelectedTest(randomTest);
      } catch (err) {
        console.error("Error fetching test:", err);
        setError(err.message || "Error loading test");
      } finally {
        setLoading(false);
      }
    };

    fetchAndSelectTest();
    return () => document.body.classList.remove("exam-full-screen");
  }, []);

  const handleSubmit = async () => {
    try {
      const user_id = localStorage.getItem("user_id");
      if (!user_id) {
        throw new Error("User ID not found. Please log in again.");
      }
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token not found. Please log in again.");
      }
      const submission_time = new Date().toISOString();

      const formattedAnswers = Object.entries(userAnswers).map(
        ([question_id, user_answer]) => ({
          question_id,
          user_answer,
        })
      );

      const response = await userTestService.evaluateTest({
        user_id,
        test_id: selectedTest.test_id,
        user_answers: formattedAnswers,
        submission_time,
        post_test_actions: ["practice"],
        token: token,
      });

      Swal.fire({
        title:
          response.avg_score < 5 ? "Examination Result" : "Congratulations!",
        html: `
          <p><strong>Average Score:</strong> ${response.avg_score} / 10</p>
          <p><strong>Current Proficiency Level:</strong> ${
            response.new_level
          }</p>
          ${
            response.avg_score < 5
              ? "<p>Your performance suggests that further study is recommended prior to publication.</p>"
              : "<p>You have attained a satisfactory score. You may now publish your work or continue refining your skills.</p>"
          }
        `,
        icon: response.avg_score < 5 ? "info" : "success",
        showCancelButton: true,
        confirmButtonColor: "#2196F3",
        cancelButtonColor: "#757575",
        confirmButtonText: response.avg_score < 5 ? "Practise Now" : "Publish",
        cancelButtonText:
          response.avg_score < 5 ? "Profile" : "Keep Practising",
        customClass: {
          popup: "swal2-popup",
          title: "swal2-title",
          htmlContainer: "swal2-html-container",
          confirmButton: "swal2-confirm button-animated",
          cancelButton: "swal2-cancel button-animated",
        },
      }).then((result) => {
        document.body.classList.remove("exam-full-screen");

        if (result.isConfirmed) {
          if (response.avg_score < 5) {
            navigate("/practice");
          } else {
            navigate("/checkbox-component");
          }
        } else if (
          result.dismiss === Swal.DismissReason.cancel &&
          response.avg_score >= 5
        ) {
          navigate("/practice");
        } else if (
          result.dismiss === Swal.DismissReason.cancel &&
          response.avg_score < 5
        ) {
          navigate("/profile");
        }
      });
    } catch (err) {
      console.error("Error submitting test:", err);
      Swal.fire({
        title: "Error",
        text: err.message || "Unable to submit your answers at this time.",
        icon: "error",
        confirmButtonText: err.message.includes("log in") ? "Login Again" : "OK",
        confirmButtonColor: "#2196F3",
        customClass: {
          popup: "swal2-popup",
          title: "swal2-title",
          htmlContainer: "swal2-html-container",
          confirmButton: "swal2-confirm button-animated",
        },
      }).then((result) => {
        if (result.isConfirmed && err.message.includes("log in")) {
          navigate("/login");
        }
      });
    }
  };

  if (loading)
    return <p className="text-center">Loading examination materials...</p>;
  if (error) return <p className="text-center text-red-500">{error}</p>;
  if (!selectedTest)
    return (
      <p className="text-center">No available examination at this time.</p>
    );

  return (
    <div className="exam-container">
      <h1 className="text-2xl font-bold text-center mb-2">
        Examination Portal
      </h1>
      <h2 className="text-lg text-center text-gray-600 mb-6">
        Current test:{" "}
        <span className="font-semibold text-blue-600">
          {selectedTest.test_type === "reading"
            ? "Reading Test"
            : "Listening Test"}
        </span>
      </h2>
      <ExamInstructions />
      {selectedTest.test_type === "reading" ? (
        <ReadingTest
          data={selectedTest}
          userAnswers={userAnswers}
          setUserAnswers={setUserAnswers}
        />
      ) : (
        <ListeningTest
          data={selectedTest}
          userAnswers={userAnswers}
          setUserAnswers={setUserAnswers}
        />
      )}

      <div className="text-center mt-8">
        <button onClick={handleSubmit} className="submit-button">
          Submit Your Responses
        </button>
      </div>
    </div>
  );
};

export default ExamPage;