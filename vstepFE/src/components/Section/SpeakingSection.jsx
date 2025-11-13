import React, { useState } from "react";

function SpeakingSection({ speakingTasks, setSpeakingTasks, maxParts }) {
  const [openAccordions, setOpenAccordions] = useState({});

  const toggleAccordion = (taskIndex) => {
    setOpenAccordions((prev) => {
      const newState = {
        ...prev,
        [taskIndex]: !prev[taskIndex],
      };
      return newState;
    });
  };

  const addSpeakingTask = () => {
    if (speakingTasks.length < maxParts) {
      setSpeakingTasks([
        ...speakingTasks,
        {
          task: `S_TASK${speakingTasks.length + 1}`,
          prompt: "",
          sample_answer: "",
        },
      ]);
    }
  };

  const updateSpeakingTask = (index, field, value) => {
    const updatedTasks = [...speakingTasks];
    updatedTasks[index] = { ...updatedTasks[index], [field]: value };
    setSpeakingTasks(updatedTasks);
  };

  const removeSpeakingTask = (index) => {
    setSpeakingTasks(speakingTasks.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div className="section-header">
        <h3>Speaking Sections</h3>
        <button
          type="button"
          className="btn btn-outline"
          onClick={addSpeakingTask}
          disabled={speakingTasks.length >= maxParts}>
          + Add Part
        </button>
      </div>

      {speakingTasks.length === 0 ? (
        <div className="empty-state">
          <p>No speaking tasks added yet. Click "Add Part" to begin.</p>
        </div>
      ) : (
        <div className="accordion">
          {speakingTasks.map((task, taskIndex) => (
            <div key={taskIndex} className="accordion-item">
              <div
                className="accordion-header"
                onClick={() => toggleAccordion(taskIndex)}>
                <span>
                  Part {taskIndex + 1}: {task.task}
                </span>
                <span className="question-count">0 questions</span>
              </div>
              <div
                className={`accordion-content ${
                  openAccordions[taskIndex] ? "active" : ""
                }`}>
                <div className="form-group">
                  <label>Task ID</label>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      marginBottom: "15px",
                    }}>
                    <input
                      type="text"
                      value={task.task}
                      onChange={(e) =>
                        updateSpeakingTask(taskIndex, "task", e.target.value)
                      }
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => updateSpeakingTask(taskIndex, "task", "")}>
                      ×
                    </button>
                  </div>
                </div>
                <div className="form-group">
                  <label>Prompt</label>
                  <textarea
                    value={task.prompt}
                    onChange={(e) =>
                      updateSpeakingTask(taskIndex, "prompt", e.target.value)
                    }
                    rows={6}
                  />
                </div>
                <div className="form-group">
                  <label>Sample Answer</label>
                  <textarea
                    value={task.sample_answer || ""}
                    onChange={(e) =>
                      updateSpeakingTask(
                        taskIndex,
                        "sample_answer",
                        e.target.value
                      )
                    }
                    rows={6}
                  />
                </div>

                <div className="button-group" style={{ marginTop: "15px" }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => removeSpeakingTask(taskIndex)}>
                    Remove Part
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SpeakingSection;
