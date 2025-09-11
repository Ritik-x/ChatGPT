import { Pinecone } from "@pinecone-database/pinecone";
// Initialize a Pinecone client with your API key
const pinecone = new Pinecone({ apiKey: process.env.PINECONE_APIKEY });

// Create a dense index with integrated embedding
const indexNameChatGpt = pinecone.Index("chatgpt-2");
export const createMemory = async ({ vectors, metaData, messageID }) => {
  await indexNameChatGpt.upsert([
    {
      id: messageID,
      values: vectors,
      metadata: metaData,
    },
  ]);
};

export const queryMemory = async ({ queryVector, limit = 5, metaData }) => {
  const data = await indexNameChatGpt.query({
    vector: queryVector,
    topK: limit,
    filter: metaData ? { metaData } : undefined, // cleaner filter handling
  });
  return data.matches;
};

// export default {createMemory , queryMemory}
