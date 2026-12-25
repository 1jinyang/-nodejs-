import { Pinecone } from "@pinecone-database/pinecone"

if (!process.env.PINECONE_API_KEY) {
  throw new Error("未配置 PINECONE_API_KEY")
}

export const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
})
