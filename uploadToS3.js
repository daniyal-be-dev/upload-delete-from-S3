import { v4 as uuidv4 } from 'uuid';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getS3Client } from './aws-client.js';

const Bucket = "s3-deleteobject"


const uploadToS3 = async (req, res) => {

    const s3 = getS3Client();


    try {
        const toUpload = req.body;
        if (!toUpload) {
            res.status(400).json("Provide the filename");
        }

        

        const uniqueId = uuidv4();
        console.log("UUID: ", uniqueId);
        const filename = `${uniqueId}-${toUpload.filename}`

        const command = new PutObjectCommand({
            Bucket,
            Key: filename
        });

        const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 900 });
        console.log("Upload URL: ", uploadUrl)


        

        // const params = {
        //     TableName: TableName,
        //     Item: {
        //         userId: filename,
        //         objectKey: filename,

        //     }
        // };

        // const objectDataSaved = await docClient.send((new PutCommand(params)));
        // console.log("Object Data saved: ", params);

    } catch (error) {

        console.log("Error: ", error.message);

    }




}

export { uploadToS3 }

