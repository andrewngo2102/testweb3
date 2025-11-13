import React, { useState, useEffect } from "react";
import Form from "@rjsf/core";
import Validator from "@rjsf/validator-ajv8";
import ReactJson from "react-json-view";
import { Box, Grid, Paper, Typography, Button } from "@mui/material";
import merge from "lodash.merge";
// import "@rjsf/core/dist/rjsf.css"; // Nếu cần thiết, có thể thêm CSS mặc định của RJSF
// Khởi tạo JSON Schema cho trang Profile
const initialSchema = {
  title: "User Profile",
  type: "object",
  properties: {
    _id: { type: "string", title: "User ID" },
    name: { type: "string", title: "Full Name" },
    email: { type: "string", format: "email", title: "Email" },
    card_data: {
      type: ["object", "null"],
      title: "Card Data",
      properties: {
        card_id: { type: "string", title: "Card ID" },
        balance: { type: "number", title: "Balance (VND)" },
        created_at: {
          type: "string",
          format: "date-time",
          title: "Card Created At",
        },
        status: { type: "string", title: "Card Status" },
        signature: { type: "string", title: "Signature" },
      },
    },
    practice_summary: {
      type: "object",
      title: "Practice Summary",
      properties: {
        total_score: { type: "number", title: "Total Score" },
        avg_score: { type: "number", title: "Average Score" },
        new_level: { type: ["string", "null"], title: "New Level" },
        skill_scores: {
          type: "object",
          title: "Skill Scores",
          properties: {
            listening: { type: "number", title: "Listening" },
            speaking: { type: "number", title: "Speaking" },
            reading: { type: "number", title: "Reading" },
            writing: { type: "number", title: "Writing" },
          },
        },
        level: { type: ["string", "null"], title: "Level" },
        rank: { type: ["string", "null"], title: "Rank" },
      },
    },
    tests: {
      type: "array",
      title: "Tests",
      items: {
        type: "object",
        properties: {
          test_id: { type: "string", title: "Test ID" },
          total_score: { type: "number", title: "Total Score" },
          submission_time: {
            type: "string",
            format: "date-time",
            title: "Submission Time",
          },
          new_level: { type: "string", title: "New Level" },
        },
      },
    },
    transaction_history: {
      type: "array",
      title: "Transaction History",
      items: {
        type: "object",
        properties: {
          transaction_id: { type: "string", title: "Transaction ID" },
          amount: { type: "number", title: "Amount (VND)" },
          description: { type: ["string", "null"], title: "Description" },
          created_at: {
            type: "string",
            format: "date-time",
            title: "Created At",
          },
          status: { type: "string", title: "Status" },
        },
      },
    },
  },
};

// Khởi tạo UI Schema mặc định (có thể để trống)
const initialUiSchema = {
  // Thông tin cơ bản
  _id: { "ui:widget": "hidden" },
  name: {
    "ui:placeholder": "Enter full name",
    "ui:classNames": "profile-input profile-input--name",
    // no updown here
  },
  email: {
    "ui:widget": "email",
    "ui:placeholder": "example@domain.com",
    "ui:classNames": "profile-input profile-input--email",
  },

  // Card Data
  card_data: {
    "ui:options": { label: false },
    card_id: {
      "ui:widget": "text",
      "ui:placeholder": "Card number",
    },
    balance: {
      // balance là number, còn updown được giữ
      "ui:widget": "updown",
      "ui:options": { label: "Balance (VND)" },
    },
    created_at: {
      "ui:widget": "alt-datetime",
    },
    status: {
      "ui:widget": "select",
    },
    signature: {
      "ui:widget": "textarea",
      "ui:options": { rows: 2 },
    },
  },

  // Practice Summary
  practice_summary: {
    "ui:options": { disabled: true, label: false },
    total_score: {
      // integer → updown OK
      "ui:widget": "updown",
    },
    avg_score: {
      // integer → updown OK
      "ui:widget": "updown",
    },
    new_level: {
      // đây là string → bỏ updown
      // bạn có thể để mặc định text hoặc remove key này hoàn toàn
    },
    skill_scores: {
      "ui:options": { label: false },
      listening: {
        // integer → updown OK
        "ui:widget": "updown",
      },
      speaking: {
        "ui:widget": "updown",
      },
      reading: {
        "ui:widget": "updown",
      },
      writing: {
        "ui:widget": "updown",
      },
    },
    level: {
      // string → text
      "ui:widget": "text",
    },
    rank: {
      // string → text
      "ui:widget": "text",
    },
  },

  // Tests array
  tests: {
    "ui:options": { orderable: false, addable: false, removable: false },
    items: {
      test_id: { "ui:widget": "hidden" },
      total_score: {
        // integer → updown OK
        "ui:widget": "updown",
      },
      submission_time: { "ui:widget": "alt-datetime" },
      new_level: {
        // string → text
        "ui:widget": "text",
      },
    },
  },

  // Transaction History
  transaction_history: {
    "ui:options": {
      orderable: false,
      addable: false,
      removable: false,
      label: false,
    },
    items: {
      transaction_id: { "ui:widget": "hidden" },
      amount: {
        // number → updown OK
        "ui:widget": "updown",
      },
      description: {
        // string → textarea
        "ui:widget": "textarea",
        "ui:options": { rows: 2 },
      },
      created_at: { "ui:widget": "alt-datetime" },
      status: {
        "ui:widget": "select",
      },
    },
  },
};

const generateUiSchemaFromSchema = (schema) => {
  if (!schema || typeof schema !== "object") return {};

  if (schema.type === "object" && schema.properties) {
    const ui = {};
    for (const key in schema.properties) {
      ui[key] = generateUiSchemaFromSchema(schema.properties[key]);
    }
    return ui;
  }

  if (schema.type === "array" && schema.items) {
    return {
      items: generateUiSchemaFromSchema(schema.items),
    };
  }

  // Default ui:options can go here
  return { "ui:options": {} };
};

const ProfileFormEditor = ({ userId }) => {
  const [schema, setSchema] = useState(initialSchema);
  //   const [uiSchema, setUiSchema] = useState(initialUiSchema);
  const uiSchemaBase = generateUiSchemaFromSchema(initialSchema);
  const [uiSchema, setUiSchema] = useState(
    merge({}, uiSchemaBase, initialUiSchema)
  );

  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/users/${userId}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Status ${res.status}`);
        return res.json();
      })
      .then((data) => setFormData(data || {}))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [userId]);

  const handleSubmit = ({ formData }) => {
    fetch(`/api/users/${userId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    })
      .then((res) => {
        if (!res.ok) throw new Error(`Status ${res.status}`);
        return res.json();
      })
      .then((data) => {
        alert("Update successful");
        setFormData(data);
      })
      .catch((err) => alert(`Update failed: ${err.message}`));
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" gutterBottom>
        Profile Editor
      </Typography>

      {/* Schema/UiSchema Editors */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1">JSON Schema</Typography>
            <ReactJson
              src={schema}
              name={false}
              collapsed={false}
              enableClipboard={true}
              displayDataTypes={false}
              theme="monokai"
              onEdit={(e) => setSchema(e.updated_src)}
              onAdd={(e) => setSchema(e.updated_src)}
              onDelete={(e) => setSchema(e.updated_src)}
            />
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle1">UI Schema</Typography>
            <ReactJson
              src={uiSchema}
              name={false}
              collapsed={false}
              enableClipboard={true}
              displayDataTypes={false}
              theme="monokai"
              onEdit={(e) => setUiSchema(e.updated_src)}
              onAdd={(e) => setUiSchema(e.updated_src)}
              onDelete={(e) => setUiSchema(e.updated_src)}
            />
          </Paper>
        </Grid>
      </Grid>

      {/* Optional status */}
      {loading && (
        <Typography color="textSecondary">Loading data...</Typography>
      )}
      {error && <Typography color="error">Error: {error}</Typography>}

      {/* Form Preview */}
      <Box sx={{ mt: 2 }}>
        <Paper sx={{ p: 2 }}>
          <Typography variant="subtitle1">Profile Form</Typography>
          <Form
            schema={schema}
            uiSchema={uiSchema}
            formData={formData}
            validator={Validator}
            onChange={({ formData }) => setFormData(formData)}
            onSubmit={handleSubmit}
            onError={(errs) => console.log(errs)}
            liveValidate>
            <Button type="submit" variant="contained" sx={{ mt: 2 }}>
              Save Profile
            </Button>
          </Form>
        </Paper>
      </Box>

      {/* Data Preview */}
      {/* <Box sx={{ mt: 2 }}>
        <Typography variant="subtitle1">Preview Data</Typography>
        <ReactJson
          src={formData}
          name={false}
          collapsed={2}
          enableClipboard={true}
          displayDataTypes={false}
          theme="monokai"
        />
      </Box> */}
    </Box>
  );
};

export default ProfileFormEditor;