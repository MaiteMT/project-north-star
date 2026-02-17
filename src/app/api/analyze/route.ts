import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

// Initialize Gemini API
const API_KEY = process.env.GEMINI_API_KEY;

export async function POST(request: Request) {
    if (!API_KEY) {
        return NextResponse.json(
            { error: 'API Key not configured', type: 'MISSING_KEY' },
            { status: 503 }
        );
    }

    try {
        const { content, advisors } = await request.json();

        if (!content || !advisors) {
            return NextResponse.json(
                { error: 'Missing content or advisors' },
                { status: 400 }
            );
        }

        const genAI = new GoogleGenerativeAI(API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `
        You are the Director of a Board of Advisors.
        Your goal is to analyze the following content using a "Board of Advisors" approach.

        Content: "${content}"

        Available Advisors:
        ${advisors.map((a: any) => `- ${a.name} (${a.domain}): ${a.philosophyPrompt}`).join('\n')}

        Task:
        1. Identify the core topic of the content.
        2. Select the 2 most relevant advisors from the list to analyze this. 
        3. Select 1 Advisor to play "Devil's Advocate" (can be one of the same or a different one, but must take an opposing or critical view).
        4. Generate a "Boardroom Consensus" (a synthesized truth statement).
        5. Generate specific analysis points from the 2 selected advisors.
        6. Generate the Devil's Advocate counter-argument.

        Return the result as a valid JSON object with this schema:
        {
          "topic": "string",
          "consensus": "string",
          "analysisPoints": [
            { "advisorName": "string", "advisorDomain": "string", "point": "string" }
          ],
          "devilsAdvocate": {
            "name": "string",
            "argument": "string"
          }
        }
      `;

        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        // Basic cleanup for JSON parsing if the model adds markdown blocks
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const data = JSON.parse(jsonStr);

        return NextResponse.json(data);

    } catch (error: any) {
        console.error('API Analysis Failed:', error);

        // Check for common errors
        const status = error?.status || 500;
        const message = error?.message || 'Internal Server Error';

        return NextResponse.json(
            { error: message, type: 'API_ERROR' },
            { status }
        );
    }
}
