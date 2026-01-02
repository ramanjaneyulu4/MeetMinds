const { GoogleGenerativeAI } = require('@google/generative-ai');
const { Pinecone } = require('@pinecone-database/pinecone');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
const embeddingModel = genAI.getGenerativeModel({ model: "text-embedding-004" });

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
const index = pinecone.Index(process.env.PINECONE_INDEX);

exports.cleanTranscript = async (transcript) => {
    const prompt = `Clean the following meeting transcript. Remove filler words (um, uh, ah), normalize spacing, and keep speaker labels. Return ONLY the cleaned text.\n\nTranscript:\n${transcript}`;
    const result = await model.generateContent(prompt);
    return result.response.text();
};

exports.generateMoM = async (transcript) => {
    const prompt = `Generate a structured Minutes of Meeting (MoM) from the transcript. 
  Return JSON format: { "keyPoints": [], "decisions": [], "openQuestions": [] }.
  Do not use Markdown formatting in the response, just raw JSON.
  
  Transcript:\n${transcript}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json|```/g, '').trim();
    return JSON.parse(text);
};

exports.extractActionItems = async (transcript) => {
    const prompt = `Extract action items from the transcript.
  Return JSON array: [{ "task": "...", "owner": "...", "deadline": "..." }].
  If deadline is not clear, infer or set to "TBD".
  Do not use Markdown formatting in the response, just raw JSON.
  
  Transcript:\n${transcript}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json|```/g, '').trim();
    return JSON.parse(text);
};

exports.generateFollowUpEmail = async (meeting) => {
    const prompt = `Generate a professional follow-up email for a meeting titled "${meeting.title}".
  
  Summary points: ${JSON.stringify(meeting.mom.keyPoints)}
  Action Items: ${JSON.stringify(meeting.actionItems)}
  
  Output ONLY the email body text.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
};

// RAG: Embedding and Pinecone
async function getEmbedding(text) {
    try {
        const result = await embeddingModel.embedContent(text);
        const embedding = result.embedding.values;

        console.log(`[DEBUG] Raw embedding dimension: ${embedding.length}`);

        if (embedding.length < 3072) {
            console.log(`[DEBUG] Padding embedding from ${embedding.length} to 3072...`);
            const padded = new Array(3072).fill(0);
            for (let i = 0; i < embedding.length; i++) {
                padded[i] = embedding[i];
            }
            return padded;
        }
        return embedding;
    } catch (error) {
        console.error("Embedding generation failed:", error);
        throw error;
    }
}

exports.upsertMeetingVectors = async (meeting) => {
    const chunks = chunkText(meeting.transcript, 1000); // Simple chunking
    const vectors = [];

    for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const embedding = await getEmbedding(chunk);
        vectors.push({
            id: `${meeting._id.toString()}_${i}`,
            values: embedding,
            metadata: {
                meetingId: meeting._id.toString(),
                date: new Date(meeting.date).toISOString().split('T')[0],
                title: meeting.title,
                text: chunk
            }
        });
    }

    if (vectors.length > 0) {
        await index.upsert(vectors);
    }
};

exports.searchMeetings = async (query) => {
    const queryEmbedding = await getEmbedding(query);
    const searchResponse = await index.query({
        vector: queryEmbedding,
        topK: 5,
        includeMetadata: true
    });

    return searchResponse.matches.map(match => ({
        score: match.score,
        meetingId: match.metadata.meetingId,
        title: match.metadata.title,
        date: match.metadata.date,
        text: match.metadata.text
    }));
};

exports.answerQuestion = async (query, contextChunks) => {
    const context = contextChunks.map(c => c.text).join('\n---\n');
    const prompt = `Answer the user's question based on the provided meeting context.
  
  Context:
  ${context}
  
  Question: ${query}`;

    const result = await model.generateContent(prompt);
    return result.response.text();
};

// Unresolved Topic Detector (Simplified)
exports.detectUnresolvedTopics = async (currentTranscript, pastMeetingsContext) => {
    // logic to compare current topics with past unresolved ones
    // For MVP, we can ask Gemini to identify unresolved topics from current transcript
    // and check against a provided list of past open questions/topics.

    // This is a complex feature. Simplification:
    // Ask Gemini: "Identify topics in this meeting that were discussed but explicitly stated as unresolved or needing follow-up."
    const prompt = `Identify unresolved topics in this meeting transcript.
  Return JSON list: [{ "topic": "...", "status": "Unresolved", "since": "Today" }]
  
  Transcript:\n${currentTranscript}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json|```/g, '').trim();
    try {
        return JSON.parse(text);
    } catch (e) {
        return [];
    }
};

function chunkText(text, chunkSize) {
    const chunks = [];
    for (let i = 0; i < text.length; i += chunkSize) {
        chunks.push(text.slice(i, i + chunkSize));
    }
    return chunks;
}
