import { GoogleGenAI, Type } from "@google/genai";
import { CodingProblem, ExecutionResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export class QuestionService {
  
  static async generateProblem(topic: string, difficulty: string): Promise<CodingProblem> {
    const prompt = `Generate a unique coding problem about ${topic} with ${difficulty} difficulty. 
    Return a JSON object with:
    - title: string
    - difficulty: string
    - description: A full Markdown description including examples.
    - starterCode: The starting code template for the user (JS, Python or C++).
    - testCases: A JSON array of objects { input: any, expected: any } to test the code.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        difficulty: { type: Type.STRING },
                        description: { type: Type.STRING },
                        starterCode: { type: Type.STRING },
                        testCases: { type: Type.STRING },
                    },
                    required: ["title", "difficulty", "description", "starterCode", "testCases"]
                }
            }
        });
        
        return JSON.parse(response.text) as CodingProblem;
    } catch (e) {
        console.error("Failed to generate problem", e);
        throw e;
    }
  }

  static async executeCode(code: string, problem: CodingProblem): Promise<ExecutionResult> {
    const prompt = `Act as a code execution engine. 
    Problem: ${problem.description}
    Test Cases (Hidden): ${problem.testCases}
    
    User Code:
    ${code}
    
    Evaluate the user's code against the test cases. 
    Return JSON:
    - passed: boolean (true if all pass)
    - output: string (console output summary)
    - details: array of { input, expected, actual, passed }
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        passed: { type: Type.BOOLEAN },
                        output: { type: Type.STRING },
                        details: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    input: { type: Type.STRING },
                                    expected: { type: Type.STRING },
                                    actual: { type: Type.STRING },
                                    passed: { type: Type.BOOLEAN }
                                }
                            }
                        }
                    }
                }
            }
        });
        
        return JSON.parse(response.text) as ExecutionResult;
    } catch (e) {
        console.error("Execution failed", e);
        return {
            passed: false,
            output: "Error: AI Execution Failed. Please try again.",
            details: []
        };
    }
  }
}