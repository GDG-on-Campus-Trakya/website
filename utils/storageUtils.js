import {
  ref,
  getDownloadURL,
  deleteObject,
  uploadBytesResumable,
} from "firebase/storage";
import { storage } from "../lib/firebase/storage";
import {
  compressImage,
  validateImageFile,
  generateFileName,
  IMMUTABLE_CACHE_CONTROL,
} from "./imageUtils";
import { logger } from "./logger";

function presetForFolder(folder = "") {
  if (folder.startsWith("profiles")) return "avatar";
  if (
    folder.startsWith("events") ||
    folder.startsWith("club-announcements") ||
    folder.startsWith("projects") ||
    folder.startsWith("personality_tests")
  ) {
    return "poster";
  }
  if (folder.startsWith("posts") || folder.startsWith("announcements")) return "social";
  if (folder.startsWith("quiz-images")) return "quiz";
  if (folder.startsWith("poll-datasets")) return "poll";
  if (folder.startsWith("tickets")) return "ticket";
  return "social";
}

export const uploadImage = async (file, folder = "images", prefix = "", options = null) => {
  try {
    // Import auth here to avoid circular dependency
    const { auth } = await import("../lib/firebase/auth");

    if (!auth.currentUser) {
      throw new Error("Resim yüklemek için oturum açmanız gerekiyor.");
    }

    validateImageFile(file);

    const compressionSpec = options || presetForFolder(folder);
    const compressedFile = await compressImage(file, compressionSpec);
    const contentType = compressedFile.type || "image/jpeg";
    const fileName = generateFileName(compressedFile.name, prefix, contentType);
    const storageRef = ref(storage, `${folder}/${fileName}`);

    // Unique timestamp+random filenames are immutable; cache for 1 year so CDN & browsers reuse them.
    const uploadTask = uploadBytesResumable(storageRef, compressedFile, {
      contentType,
      cacheControl: IMMUTABLE_CACHE_CONTROL,
      customMetadata: {
        uploadedBy: auth.currentUser.uid,
        uploadedAt: new Date().toISOString(),
      },
    });

    return new Promise((resolve, reject) => {
      uploadTask.on(
        "state_changed",
        () => {},
        (error) => {
          logger.error("Upload error details:", {
            code: error.code,
            message: error.message,
            customData: error.customData,
            serverResponse: error.serverResponse,
          });
          reject(error);
        },
        async () => {
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            resolve({
              url: downloadURL,
              path: uploadTask.snapshot.ref.fullPath,
              fileName,
            });
          } catch (error) {
            reject(error);
          }
        }
      );
    });
  } catch (error) {
    logger.error("Resim yükleme hatası:", error);
    throw error;
  }
};

export const deleteImage = async (imagePath) => {
  try {
    const imageRef = ref(storage, imagePath);
    await deleteObject(imageRef);
    return true;
  } catch (error) {
    logger.error("Resim silme hatası:", error);
    throw error;
  }
};

export const StoragePaths = {
  EVENTS: "events",
  PROFILES: "profiles",
  SPONSORS: "sponsors",
  PROJECTS: "projects",
  RAFFLE_ANNOUNCEMENTS: "announcements", // For raffle results (socialUtils)
  CLUB_ANNOUNCEMENTS: "club-announcements", // For general club announcements
};
