import React, { useEffect, useRef, useState } from "react";
import "../../assets/styles/practice.css";

const SpeakingPractice = ({
  currentSection,
  currentSectionIndex,
  setCurrentSectionIndex,
  answers,
  setAnswers,
  handleSubmit,
  timeLeft,
  sections,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recognitionRef = useRef(null);
  const audioRef = useRef(null);

  const totalSections = sections.length;

  const partNumber = currentSection.part
    ? (typeof currentSection.part === "string"
        ? parseInt(currentSection.part.replace(/Part\s*/i, ""))
        : currentSection.part) || currentSectionIndex + 1
    : currentSectionIndex + 1;

  useEffect(() => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    const currentAnswer = answers[`part_${partNumber}`] || {
      part: partNumber,
      user_audio: null,
      transcript: "",
    };
    setTranscript(currentAnswer.transcript || "");
    setAudioUrl(null);
    if (currentAnswer.user_audio) {
      const byteCharacters = atob(currentAnswer.user_audio.split(",")[1]);
      const byteNumbers = new Uint8Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const blob = new Blob([byteNumbers], { type: "audio/mp3" });
      setAudioUrl(URL.createObjectURL(blob));
    }
    setIsPlaying(false);
    audioChunksRef.current = [];
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSectionIndex, answers, partNumber]);

  useEffect(() => {
    if (
      !("webkitSpeechRecognition" in window || "SpeechRecognition" in window)
    ) {
      console.warn("Speech Recognition API not supported in this browser.");
    } else {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (event) => {
        const lastResult = event.results[event.results.length - 1];
        if (lastResult.isFinal) {
          setTranscript((prev) => prev + " " + lastResult[0].transcript);
        }
      };
    }
  }, []);

  const startRecording = async () => {
    setTranscript("");
    setIsRecording(true);
    setAudioUrl(null);
    audioChunksRef.current = [];
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorderRef.current = new MediaRecorder(stream);

    mediaRecorderRef.current.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunksRef.current.push(event.data);
      }
    };

    mediaRecorderRef.current.onstop = () => {
      const audioBlob = new Blob(audioChunksRef.current, {
        type: "audio/mp3",
      });
      const url = URL.createObjectURL(audioBlob);
      setAudioUrl(url);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAnswers((prev) => ({
          ...prev,
          [`part_${partNumber}`]: {
            part: partNumber,
            user_audio: reader.result,
            transcript,
          },
        }));
      };
      reader.readAsDataURL(audioBlob);
    };

    mediaRecorderRef.current.start();
    recognitionRef.current?.start();
  };

  const stopRecording = () => {
    setIsRecording(false);
    mediaRecorderRef.current?.stop();
    recognitionRef.current?.stop();
  };

  const togglePlay = () => {
    if (!audioUrl) return;

    if (!audioRef.current) {
      audioRef.current = new Audio(audioUrl);
      audioRef.current.addEventListener("ended", () => setIsPlaying(false));
    }

    if (isPlaying) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    } else {
      audioRef.current.play().catch((err) => console.error("Play error:", err));
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="speaking-container">
      <h3>Part {partNumber}</h3>
      <div>
        <p>
          Prompt for Intellectual Composition:{" "}
          {currentSection.prompt || "Alas, no prompt was bestowed."}
        </p>

        <div className="recording-controls">
          {!isRecording ? (
            <button onClick={startRecording}>🎙️ Start Recording</button>
          ) : (
            <button onClick={stopRecording}>⏹️ Stop Recording</button>
          )}
          {audioUrl && !isRecording && (
            <button
              className={`play-button ${isPlaying ? "playing" : ""}`}
              onClick={togglePlay}
              disabled={!audioUrl}>
              Play Recording
            </button>
          )}
        </div>

        <div className="transcript-box">
          <strong>📝 Transcript:</strong>
          <p>{transcript || "No transcript available yet."}</p>
        </div>
      </div>

      <div className="practice-footer">
        <div className="navigation-buttons">
          <button
            onClick={() =>
              setCurrentSectionIndex((prev) => Math.max(0, prev - 1))
            }
            disabled={currentSectionIndex === 0}>
            Previous
          </button>
          <button
            onClick={() =>
              setCurrentSectionIndex((prev) =>
                Math.min(totalSections - 1, prev + 1)
              )
            }
            disabled={currentSectionIndex === totalSections - 1}>
            Next
          </button>
        </div>
        <button className="submit-button" onClick={handleSubmit}>
          Submit
        </button>
      </div>

      <div className="practice-info">
        <span>
          Time Remaining in This Intellectual Endeavour:{" "}
          {Math.floor(timeLeft / 60)}:
          {(timeLeft % 60).toString().padStart(2, "0")}
        </span>
      </div>
    </div>
  );
};

export default SpeakingPractice;
