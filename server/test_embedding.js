require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testEmbedding() {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "text-embedding-004" });

    try {
        const result = await model.embedContent({
            content: { parts: [{ text: "Test content" }] },
            taskType: "RETRIEVAL_DOCUMENT",
            outputDimensionality: 3072
        });
        console.log("Success! Dimension:", result.embedding.values.length);
    } catch (e) {
        console.error("Error:", e.message);
    }
}

testEmbedding();
