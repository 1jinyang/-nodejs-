import { Md5 } from "ts-md5"
import { NextResponse } from "next/server"
import { WebPDFLoader } from "@langchain/community/document_loaders/web/pdf"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters"
import type { Document } from "@langchain/core/documents"
import { pc } from "@/lib/pinecone"
import { insertFile } from "@/db"

export const runtime = "nodejs"

export async function POST(req: Request) {
  let stage = "接收文件"

  try {
    // 1. 获取文件
    const formData = await req.formData()
    const file = formData.get("file")

    //读取失败-400
    if (!(file instanceof File)) {
      return NextResponse.json(
        { message: "没有获取到文件" },
        { status: 400 }
      )
    }
    
    console.log("1. 获取文件成功:", file.name)
    console.log("文件大小:", file.size)

    // 2. 解析 PDF
    stage = "PDF 解析"

    const buffer = await file.arrayBuffer()

    const blob = new Blob([buffer], {
      type: "application/pdf",
    })

    const loader = new WebPDFLoader(blob)

    const docs = await loader.load()

    console.log("2. PDF 解析成功")
    console.log("文档数量:", docs.length)
    console.log(
      "提取文字总长度:",
      docs.reduce((n, doc) => n + doc.pageContent.length, 0)
    )

    if (!docs.length) {
      return NextResponse.json(
        { message: "PDF 解析结果为空" },
        { status: 422 }
      )
    }

    // 3. 文档切片
    stage = "文档切片"

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    })

    const chunks = (
      await splitter.splitDocuments(docs)
    ).filter(chunk => chunk.pageContent.trim().length > 0)

    console.log("3. 文档切片成功")
    console.log("切片数量:", chunks.length)

    if (!chunks.length) {
      return NextResponse.json(
        { message: "没有提取到有效文字，请检查 PDF 是否为扫描件" },
        { status: 422 }
      )
    }

    // 4. 写入 Pinecone
    stage = "写入 Pinecone"

    console.log("4. 准备写入 Pinecone")

    await upsertChunks(file.name, chunks)

    console.log("5. Pinecone 写入成功")

    stage = "保存文件记录"
    await insertFile(file.name, Md5.hashStr(file.name))

    return NextResponse.json({
      message: "文件上传成功",
      chunks: chunks.length,
    })

  } catch (error) {
    console.error("上传失败阶段:", stage)

    if (error instanceof Error) {
      console.error("错误名称:", error.name)
      console.error("错误信息:", error.message)
      console.error("错误堆栈:", error.stack)
    } else {
      console.error("未知异常")
    }

    return NextResponse.json(
      {
        message: `${stage}失败，请稍后重试`,
        stage,
      },
      { status: 500 }
    )
  }
}

async function upsertChunks(
  fileName: string,
  chunks: Document[]
) {
  const prefix = Md5.hashStr(fileName)

  const index = pc.index({
    name: "chatbot",
  })

  const documents = chunks.map((chunk, i) => ({
    _id: `${prefix}-${i}`,

    // 必须与 Pinecone Schema 中的向量化字段一致
    chunk_text: chunk.pageContent,

    title: fileName,
  }))

  // 分批写入
  const batchSize = 20

  for (let i = 0; i < documents.length; i += batchSize) {
    const batch = documents.slice(i, i + batchSize)

    console.log(
      `正在写入第 ${i / batchSize + 1} 批，数量: ${batch.length}`
    )

    const result = await index.documents.upsert({
      documents: batch,
    })

    console.log("当前批次写入成功:", result.upsertedCount)
  }
}
