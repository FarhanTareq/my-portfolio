import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { getAdminSession } from "@/lib/auth";

const f = createUploadthing();

const projectImages = {
  image: {
    maxFileSize: "8MB",
    maxFileCount: 12,
  },
} as const;

export const ourFileRouter = {
  projectImage: f(projectImages)
    .middleware(async () => {
      const session = await getAdminSession();
      if (!session) throw new UploadThingError("Sign in as admin to upload project images.");
      return { adminEmail: session.email };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return {
        uploadedBy: metadata.adminEmail,
        key: file.key,
        url: file.ufsUrl || file.url,
        name: file.name,
        size: file.size,
      };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
