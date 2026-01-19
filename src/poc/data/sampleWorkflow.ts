import type { WorkflowDefinition } from "../models/types";

export const SAMPLE_WORKFLOW: WorkflowDefinition = {
  id: "wf_tax_corp",
  name: "US TAX CORP - POC",
  status: "draft",
  version: 1,
  entryNodeId: "n_input",
  nodes: [
    {
      id: "n_input",
      type: "input",
      title: "Client Inputs",
      parameters: [
        {
          key: "filing_status",
          label: "Filing Status",
          type: "select",
          required: true,
          options: [
            { label: "Single", value: "single" },
            { label: "Married Filing Jointly", value: "mfj" },
          ],
        },
        { key: "gross_income", label: "Gross Income", type: "currency", required: true, validations: { min: 0 } },
        { key: "deductions", label: "Deductions", type: "currency", required: true, validations: { min: 0 } },

        // file input (balance sheet)
        {
          key: "balance_sheet",
          label: "Balance Sheet (CSV/XLSX)",
          type: "file",
          required: true,
          file: { allowedFormats: ["csv", "xlsx"], maxSizeMB: 15 },
        },
      ],
    },
    {
      id: "n_compute",
      type: "compute",
      title: "Compute",
      derived: [
        {
          key: "taxable_income",
          label: "Taxable Income",
          valueType: "currency",
          expressionAst: {
            type: "binary",
            op: "-",
            left: { type: "var", path: "inputs.gross_income" },
            right: { type: "var", path: "inputs.deductions" },
          },
        },
        {
          key: "current_ratio",
          label: "Current Ratio",
          valueType: "number",
          expressionAst: {
            type: "binary",
            op: "/",
            left: { type: "var", path: "files.balance_sheet.parsed.assets.current_assets" },
            right: { type: "var", path: "files.balance_sheet.parsed.liabilities.current_liabilities" },
          },
        },
      ],
    },
    {
      id: "n_rule",
      type: "rule",
      title: "Rules",
      mode: "ALL",
      rules: [
        {
          id: "r_income_single",
          name: "Taxable income > 100000 AND filing_status == single",
          whenAst: {
            type: "logical",
            op: "AND",
            args: [
              {
                type: "compare",
                op: ">",
                left: { type: "var", path: "derived.taxable_income" },
                right: { type: "num", value: 100000 },
              },
              {
                type: "compare",
                op: "==",
                left: { type: "var", path: "inputs.filing_status" },
                right: { type: "str", value: "single" },
              },
            ],
          },
        },
        {
          id: "r_current_ratio",
          name: "Current ratio >= 1.2 (from balance sheet)",
          whenAst: {
            type: "compare",
            op: ">=",
            left: { type: "var", path: "derived.current_ratio" },
            right: { type: "num", value: 1.2 },
          },
        },
      ],
    },
    {
      id: "n_pass",
      type: "message",
      title: "PASS",
      severity: "success",
      message: "Eligible based on current logic.",
    },
    {
      id: "n_fail",
      type: "message",
      title: "FAIL",
      severity: "warning",
      message: "Not eligible or requires more info.",
    },
    { id: "n_end", type: "end", title: "End" },
  ],
  edges: [
    { from: "n_input", to: "n_compute", on: "always" },
    { from: "n_compute", to: "n_rule", on: "always" },
    { from: "n_rule", to: "n_pass", on: "pass" },
    { from: "n_rule", to: "n_fail", on: "fail" },
    { from: "n_pass", to: "n_end", on: "always" },
    { from: "n_fail", to: "n_end", on: "always" },
  ],
};



export const SAMPLE_WORKFLOW_NO_FILE: WorkflowDefinition = {
  id: "wf_tax_poc_v1",
  name: "US TAX CORP – Runtime POC (No File)",
  status: "draft",
  version: 1,
  entryNodeId: "node_input_basic",

  nodes: [
    {
      id: "node_input_basic",
      type: "input",
      title: "Basic Client Information",
      parameters: [
        {
          key: "filing_status",
          label: "Filing Status",
          type: "select",
          required: true,
          options: [
            { label: "Single", value: "single" },
            { label: "Married Filing Jointly", value: "mfj" },
          ],
        },
        {
          key: "gross_income",
          label: "Gross Income",
          type: "currency",
          required: true,
          validations: { min: 0 },
          placeholder: "e.g. 150000",
        },
        {
          key: "deductions",
          label: "Total Deductions",
          type: "currency",
          required: true,
          validations: { min: 0 },
          placeholder: "e.g. 20000",
        },
        {
          key: "current_assets",
          label: "Current Assets",
          type: "currency",
          required: true,
          validations: { min: 0 },
          placeholder: "e.g. 500000",
        },
        {
          key: "current_liabilities",
          label: "Current Liabilities",
          type: "currency",
          required: true,
          validations: { min: 0 },
          placeholder: "e.g. 300000",
        },
      ],
    },

    {
      id: "node_compute",
      type: "compute",
      title: "Compute Derived Values",
      derived: [
        {
          key: "taxable_income",
          label: "Taxable Income",
          valueType: "currency",
          expressionAst: {
            type: "binary",
            op: "-",
            left: { type: "var", path: "inputs.gross_income" },
            right: { type: "var", path: "inputs.deductions" },
          },
        },
        {
          key: "current_ratio",
          label: "Current Ratio",
          valueType: "number",
          expressionAst: {
            type: "binary",
            op: "/",
            left: { type: "var", path: "inputs.current_assets" },
            right: { type: "var", path: "inputs.current_liabilities" },
          },
        },
      ],
    },

    {
      id: "node_rules",
      type: "rule",
      title: "Eligibility Rules",
      mode: "ALL",
      rules: [
        {
          id: "rule_high_income_single",
          name: "High income + single filer",
          whenAst: {
            type: "logical",
            op: "AND",
            args: [
              {
                type: "compare",
                op: ">",
                left: { type: "var", path: "derived.taxable_income" },
                right: { type: "num", value: 100000 },
              },
              {
                type: "compare",
                op: "==",
                left: { type: "var", path: "inputs.filing_status" },
                right: { type: "str", value: "single" },
              },
            ],
          },
        },
        {
          id: "rule_current_ratio",
          name: "Current ratio should be ≥ 1.2",
          whenAst: {
            type: "compare",
            op: ">=",
            left: { type: "var", path: "derived.current_ratio" },
            right: { type: "num", value: 1.2 },
          },
        },
      ],
    },

    {
      id: "node_pass",
      type: "message",
      title: "Eligible",
      severity: "success",
      message:
        "Client appears eligible based on taxable income and current ratio checks.",
    },

    {
      id: "node_fail",
      type: "message",
      title: "Not Eligible",
      severity: "warning",
      message:
        "Client does not meet one or more eligibility conditions. Additional review required.",
    },

    { id: "node_end", type: "end", title: "End" },
  ],

  edges: [
    { from: "node_input_basic", to: "node_compute", on: "always" },
    { from: "node_compute", to: "node_rules", on: "always" },
    { from: "node_rules", to: "node_pass", on: "pass" },
    { from: "node_rules", to: "node_fail", on: "fail" },
    { from: "node_pass", to: "node_end", on: "always" },
    { from: "node_fail", to: "node_end", on: "always" },
  ],
};
