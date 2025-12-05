import { v4 as uuidv4 } from 'uuid';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getS3Client } from './aws-client.js';



const uploadToS3 = async (req, res) => {
    const Bucket = "s3-deleteobject";
    const s3 = getS3Client();
    const input = req.body;
    const allowedExtensions = ["jpg", "jpeg", "png", "pdf", "txt", "mp4", "docx"];

    try {
        if (!input) {
            return res.status(400).json({
                success: false,
                message: "Request body is required."
            });
        }

        let files = [];

        if (Array.isArray(input)) {
            files = input;
        } else {
            files = [input]; 
        }

        const errors = [];
        const validatedFiles = [];

        for (let file of files) {
            let fileError = null;

        if (!file.filename) {
            fileError = "Filename is required.";
        } 
        else if (typeof file.filename !== "string") {
            fileError = "Filename must be a string.";
        } 
        else {
            const ext = file.filename.split(".").pop().toLowerCase();
            if (!allowedExtensions.includes(ext)) {
                fileError = "Invalid file extension or not provided.";
            }
        }

        if (fileError) {
            errors.push({
                filename: file.filename ?? null,
                issue: fileError
            });
        } else {
            validatedFiles.push(file);
        }

        }

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Validation failed for one or more files.",
                errors,
                validatedFiles
            });
        }

        const uploadResults = [];

        for (let file of validatedFiles) {
            const uniqueId = uuidv4();
            const uniqueFilename = `${uniqueId}-${file.filename}`;

            const command = new PutObjectCommand({
                Bucket,
                Key: uniqueFilename,
                ContentType: file.contentType
            });

            const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });

            uploadResults.push({
                filename: uniqueFilename,
                uploadUrl,
                expiresIn: 300
            });
        }
        console.log(uploadResults);
        return res.status(200).json({
            success: true,
            files: uploadResults
        });

    } catch (error) {
        console.log("Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to generate signed URLs.",
            error: error.message
        });
    }
};

export { uploadToS3 }

