import { MongoClient } from "mongodb"

export async function POST(request: Request) {
  try {
    const { data } = await request.json()

    if (!data || !Array.isArray(data)) {
      return Response.json({ error: "Invalid data format" }, { status: 400 })
    }

    const mongoUri = process.env.MONGODB_URI
    if (!mongoUri) {
      return Response.json({ error: "MongoDB URI not configured" }, { status: 500 })
    }

    const client = new MongoClient(mongoUri)
    await client.connect()

    const database = client.db("excel_converter")
    const collection = database.collection("Toyota_Test")

    // Add timestamp to each document
    const documentsWithTimestamp = data.map((doc) => ({
      ...doc,
      uploadedAt: new Date(),
    }))

    const result = await collection.insertMany(documentsWithTimestamp)

    await client.close()

    return Response.json(
      {
        success: true,
        message: `Successfully uploaded ${result.insertedIds.length} documents to MongoDB`,
        insertedCount: result.insertedIds.length,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("MongoDB upload error:", error)
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Failed to upload to MongoDB",
      },
      { status: 500 },
    )
  }
}
