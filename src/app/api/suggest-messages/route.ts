import { GoogleGenerativeAI } from "@google/generative-ai";

export const runtime = "edge";

// Fallback suggestions if API key is not available
const FALLBACK_SUGGESTIONS = [
  "What's a hobby you've recently started?||If you could have dinner with any historical figure, who would it be?||What's a simple thing that makes you happy?",
  "What's your favorite way to spend a weekend?||If you could learn any skill instantly, what would it be?||What's the best advice you've ever received?",
  "What's a book or movie that changed your perspective?||What's your dream travel destination?||What's something you're grateful for today?",
  "What's a goal you're working towards?||What's your favorite childhood memory?||If you could have any superpower, what would it be?",
  "What's something new you learned recently?||What's your go-to comfort food?||What's a talent you wish you had?"
];

export async function POST(req: Request) {
  try {
    // Check if API key exists
    const hasApiKey = !!process.env.GEMINI_API_KEY;
    console.log("Gemini API Request started. Key exists:", hasApiKey);

    // If no API key, return random fallback suggestions
    if (!hasApiKey) {
      console.log("No Gemini API key - using fallback suggestions");
      const randomSuggestion = FALLBACK_SUGGESTIONS[Math.floor(Math.random() * FALLBACK_SUGGESTIONS.length)];
      return new Response(randomSuggestion, {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
        },
      });
    }

    try { await req.json(); } catch { }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash-lite",
    });

    const prompt = `Create a list of three open-ended and engaging questions formatted as a single string. Each question should be separated by "||". These questions are for an anonymous social messaging platform, like Qooh.me, and should be suitable for a diverse audience. Avoid personal or sensitive topics, focusing instead on universal themes that encourage friendly interaction. For example, your output should be structured like this:
"What's a hobby you've recently started?||If you could have dinner with any historical figure, who would it be?||What's a simple thing that makes you happy?". Ensure the questions are intriguing, foster curiosity, and contribute to a positive and welcoming conversational environment.`;

    const result = await model.generateContentStream(prompt);

    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        for await (const chunk of result.stream) {
          const text = chunk.text();
          if (text) controller.enqueue(encoder.encode(text));
        }
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
        "Transfer-Encoding": "chunked",
      },
    });

  } catch (error: any) {
    console.error("Gemini Error:", error);
    // Return fallback suggestion on error
    const randomSuggestion = FALLBACK_SUGGESTIONS[Math.floor(Math.random() * FALLBACK_SUGGESTIONS.length)];
    return new Response(randomSuggestion, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  }
}