import { v4 as uuidv4 } from 'uuid';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getS3Client } from './aws-client.js';

const Bucket = "s3-deleteobject"


const uploadToS3 = async (req, res) => {

    const s3 = getS3Client();
    const toUpload = req.body;


    try {

         if (!toUpload || !toUpload.filename) {
            return res.status(400).json({
                success: false,
                message: "filename is required in the request body."
            });
        }

         if (typeof toUpload.filename !== "string") {
            return res.status(400).json({
                success: false,
                message: "filename must be a string."
            });
        }

        const uniqueId = uuidv4();
        // console.log("UUID: ", uniqueId);
        const filename = `${uniqueId}-${toUpload.filename}`

        const command = new PutObjectCommand({
            Bucket,
            Key: filename
        });

        const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
        console.log("Upload URL: ", uploadUrl)

         return res.status(200).json({
            success: true,
            uploadUrl,
            key: filename,
            expiresIn: 900
        });


    } catch (error) {

        console.log("Error: ", error.message);
         return res.status(500).json({
            success: false,
            message:"Failed to generate signed URL",
            error: error.message
        });

    }




}

export { uploadToS3 }

