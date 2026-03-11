import { GoogleGenAI, Type } from "@google/genai";
import { DiffResult } from '../types';

const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const compareDocuments = async (oldFile: File, newFile: File): Promise<DiffResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Load files
  const oldDocPart = await fileToGenerativePart(oldFile);
  const newDocPart = await fileToGenerativePart(newFile);

  // Schema for structured JSON output
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      summary: {
        type: Type.STRING,
        description: "A comprehensive, highly formatted HTML summary of changes. Use <h3> for sections, <strong> for emphasis, and <ul>/<li> for bullet points. Do not return plain text.",
      },
      diffContentHtml: {
        type: Type.STRING,
        description: "The full text of the document formatted with specific HTML styles for added (green), deleted (red), and modified (blue) sections.",
      },
    },
    required: ["summary", "diffContentHtml"],
  };

  const prompt = `
    You are an expert legal and policy document auditor. 
    Compare the two attached PDF documents (Old Version vs New Version).
    
    Task 1: Detailed HTML Summary
    - Provide a comprehensive summary of ALL changes.
    - Format the summary using CLEAN HTML tags (<h3>, <strong>, <ul>, <li>).
    - Group changes by Policy Section / Article / Rule Number.
    - Use clear headings for each section of changes.
    - For each significant change, provide a bulleted list explaining the "Old Rule" vs "New Rule" and the practical implications.
    - Ensure the summary looks professional and is easy to scan.
    
    Task 2: Redlined Document (HTML)
    - Reconstruct the document content in HTML.
    - You MUST use the following specific styling rules for highlighting changes:

    1. **WHOLLY ADDED SECTIONS (Green)**
       - If a paragraph, list item, or section is completely new in the v2 document:
       - Wrap it in: <div style="background-color: #f0fdf4; border-left: 4px solid #22c55e; padding: 12px; margin: 8px 0; color: #14532d;"> ...content... </div>
    
    2. **WHOLLY DELETED SECTIONS (Red)**
       - If a paragraph, list item, or section existed in v1 but is removed in v2:
       - Include it but wrap it in: <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 12px; margin: 8px 0; color: #991b1b; text-decoration: line-through;"> ...content... </div>
    
    3. **MODIFIED SECTIONS (Blue Container)**
       - If a paragraph/sentence exists in both but has text changes:
       - Wrap the *entire* paragraph/block in: <div style="background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 12px; margin: 8px 0; color: #1e293b;"> ...content... </div>
       - INSIDE this Blue block:
         - Show removed words wrapped in: <del style="color: #ef4444; text-decoration: line-through; background-color: #fee2e2; padding: 0 2px;">old text</del>
         - Show added words wrapped in: <ins style="color: #16a34a; text-decoration: none; font-weight: bold; background-color: #dcfce7; padding: 0 2px;">new text</ins>
    
    - **UNCHANGED SECTIONS**:
      - For large blocks of text (whole pages/articles) that are completely identical:
      - You may use a placeholder: <div style="padding: 1rem; margin: 1rem 0; background-color: #f8fafc; color: #94a3b8; border: 1px dashed #e2e8f0; text-align: center; font-size: 0.875rem;">[ ... Unchanged Content ... ]</div>
      - IMPORTANT: Do not use placeholders if there is even a small change nearby. Show full context around changes.

    - Maintain standard HTML tags (h1, h2, ul, li, p) for structure within the containers.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { text: "Old Version (v1):" },
          oldDocPart,
          { text: "New Version (v2):" },
          newDocPart,
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        thinkingConfig: { thinkingBudget: 10240 }, 
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as DiffResult;
  } catch (error) {
    console.error("Error comparing documents:", error);
    throw error;
  }
};