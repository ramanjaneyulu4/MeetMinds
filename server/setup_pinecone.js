require('dotenv').config();
const { Pinecone } = require('@pinecone-database/pinecone');

async function setupPinecone() {
    const apiKey = process.env.PINECONE_API_KEY;
    const indexName = process.env.PINECONE_INDEX || 'meetminds';

    if (!apiKey) {
        console.error("No PINECONE_API_KEY found.");
        return;
    }

    const pinecone = new Pinecone({ apiKey });

    try {
        const existingIndexes = await pinecone.listIndexes();
        const indexExists = existingIndexes.indexes && existingIndexes.indexes.some(idx => idx.name === indexName);

        if (indexExists) {
            console.log(`Index '${indexName}' exists. Checking details...`);
            const description = await pinecone.describeIndex(indexName);

            if (description.dimension !== 3072) {
                console.log(`Dimension mismatch! Found: ${description.dimension}, Expected: 3072.`);
                console.log(`Deleting index '${indexName}'...`);
                await pinecone.deleteIndex(indexName);
                console.log("Index deleted. Waiting 10 seconds before recreation...");
                await new Promise(resolve => setTimeout(resolve, 10000));
            } else {
                console.log(`Index '${indexName}' already has correct dimension (3072). No action needed.`);
                return;
            }
        } else {
            console.log(`Index '${indexName}' does not exist.`);
        }

        console.log(`Creating index '${indexName}' with dimension 3072...`);
        await pinecone.createIndex({
            name: indexName,
            dimension: 3072,
            metric: 'cosine',
            spec: {
                serverless: {
                    cloud: 'aws',
                    region: 'us-east-1'
                }
            }
        });
        console.log(`Index '${indexName}' created successfully.`);

    } catch (err) {
        console.error("Pinecone Setup Error:", err);
    }
}

setupPinecone();
