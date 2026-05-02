const axios = require('axios');
const GROQ_API_KEY = process.env.GROQ_API_KEY ;
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

async function askGroq(prompt) {
  const body = {
    model: "llama-3.1-8b-instant", // Updated model per user request
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
  };
  
  try {
    const response = await axios.post(GROQ_URL, body, {
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data.choices[0]?.message?.content || "No answer found.";
  } catch (err) {
    console.error('Groq API error:', err?.response?.data || err.message);
    return "AI service is temporarily unavailable. Please try again later.";
  }
}

async function askGroqVision(prompt, base64Image) {
  // Groq decommissioned all vision models. We automatically fallback to Gemini Vision.
  const GEMINI_API_KEY = process.env.GROQ_API_KEY;
  const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
  
  // Extract pure base64 data and mime type
  const mimeMatch = base64Image.match(/^data:(image\/\w+);base64,/);
  const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
  const pureBase64 = base64Image.split(',')[1] || base64Image;

  const body = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: mimeType,
              data: pureBase64
            }
          }
        ]
      }
    ]
  };
  
  try {
    const response = await axios.post(GEMINI_URL, body, {
      headers: { 'Content-Type': 'application/json' }
    });
    return response.data.candidates[0]?.content?.parts[0]?.text || "No vision analysis found.";
  } catch (err) {
    console.error('Gemini Vision API error:', err?.response?.data || err.message);
    return "Vision AI service is temporarily unavailable.";
  }
}

async function getGroqChatCompletion(messages) {
  const body = {
    model: "llama-3.1-8b-instant",
    messages: messages,
    temperature: 0.2, // Low temp for structured tool execution
  };
  
  const response = await axios.post(GROQ_URL, body, {
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json'
    }
  });
  return response.data;
}

module.exports = { askGroq, askGroqVision, getGroqChatCompletion };
