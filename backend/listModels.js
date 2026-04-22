require('ts-node').register({ transpileOnly: true });
const { GoogleGenAI } = require('@google/genai');
const dotenv = require('dotenv');
dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function list() {
  try {
    const models = await ai.models.list(); // Or however it's called in the new SDK
    console.log(models);
  } catch (e) {
    console.error(e);
  }
}
list();
