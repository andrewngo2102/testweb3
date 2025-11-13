import React, { useState } from "react";

function WritingSection({ writingTasks, setWritingTasks, maxParts }) {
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

  const addWritingTask = () => {
    if (writingTasks.length < maxParts) {
      setWritingTasks([
        ...writingTasks,
        {
          task: `W_TASK${writingTasks.length + 1}`,
          prompt: "",
        },
      ]);
    }
  };

  const updateWritingTask = (index, field, value) => {
    const updatedTasks = [...writingTasks];
    updatedTasks[index] = { ...updatedTasks[index], [field]: value };
    setWritingTasks(updatedTasks);
  };

  const removeWritingTask = (index) => {
    setWritingTasks(writingTasks.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div className="section-header">
        <h3>Writing Sections</h3>
        <button
          type="button"
          className="btn btn-outline"
          onClick={addWritingTask}
          disabled={writingTasks.length >= maxParts}
        >
          + Add Part
        </button>
      </div>

      {writingTasks.length === 0 ? (
        <div className="empty-state">
          <p>No writing tasks added yet. Click "Add Part" to begin.</p>
        </div>
      ) : (
        <div className="accordion">
          {writingTasks.map((task, taskIndex) => (
            <div key={taskIndex} className="accordion-item">
              <div
                className="accordion-header"
                onClick={() => toggleAccordion(taskIndex)}
              >
                <span>
                  Part {taskIndex + 1}: {task.task}
                </span>
                <span className="question-count">0 questions</span>
              </div>
              <div
                className={`accordion-content ${openAccordions[taskIndex] ? "active" : ""}`}
              >
                <div className="form-group">
                  <label>Task ID</label>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "15px" }}>
                    <input
                      type="text"
                      value={task.task}
                      onChange={(e) => updateWritingTask(taskIndex, "task", e.target.value)}
                      style={{ flex: 1 }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => updateWritingTask(taskIndex, "task", "")}
                    >
                      ×
                    </button>
                  </div>
                </div>
                <div className="form-group">
                  <label>Prompt</label>
                  <textarea
                    value={task.prompt}
                    onChange={(e) => updateWritingTask(taskIndex, "prompt", e.target.value)}
                    rows={6}
                  />
                </div>
                <div className="button-group" style={{ marginTop: "15px" }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => removeWritingTask(taskIndex)}
                  >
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

export default WritingSection;