import { NextResponse } from "next/server";

export async function GET(request, { params }) {
  try {
    const { path: pathSegments } = await params;
    const filePath = pathSegments.join("/");

    // Only allow access to public-files folder and block path traversal
    if (!filePath.startsWith("public-files/") || filePath.includes("..")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const bucketName = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
    if (!bucketName) {
      return NextResponse.json({ error: "Storage bucket not configured" }, { status: 500 });
    }

    const encodedPath = encodeURIComponent(filePath);
    const storageUrl = `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodedPath}?alt=media`;

    // Redirect directly to Google Storage CDN so large files never buffer in Serverless RAM
    // or incur double Vercel Fast Origin + Fast Data Transfer charges.
    return NextResponse.redirect(storageUrl, {
      status: 307,
      headers: {
        "Cache-Control":
          "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch (error) {
    console.error("File proxy error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
