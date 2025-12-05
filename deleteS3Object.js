import {DeleteObjectCommand, HeadObjectCommand} from '@aws-sdk/client-s3';
import { getS3Client } from './aws-client.js';
import { DeleteCommand } from '@aws-sdk/lib-dynamodb';
import {getDocClient} from './aws-client.js';

const Bucket = "s3-deleteobject";
const TableName = "S3-Objects-Data"

const deleteS3Object = async (req, res) => {
    try {
        const s3 = getS3Client();
        const docClient = getDocClient();

        const input = req.body;
        if (!input) {
            return res.status(400).json({ error: "No data provided in request body" });
        }

        let filesToDelete = [];
        let invalidFiles = [];
        if (Array.isArray(input)) {
            input.forEach(file => {
                if (!file.filename || typeof file.filename !== 'string') {
                    console.log("filename:",file.filename);
                    invalidFiles.push(file.filename);
                }
                else{
                    filesToDelete.push(file.filename);
                }
            });  
        }
        if(invalidFiles.length >0){
            return res.status(500).json({
                message:"Some filenames are either null or invalid"
            })
        }
        
        if (filesToDelete.length === 0) {
            return res.status(400).json({ error: "No valid filenames provided" });
        }

        if (!Array.isArray(input) && input.filename && typeof input.filename === 'string') {
            // filesToDelete.push(input.filename);
            
            let filename = input.filename;
            try {
                    await s3.send(new HeadObjectCommand({ Bucket, Key: filename }));
                    await s3.send(new DeleteObjectCommand({ Bucket, Key: filename }));
    
                    await docClient.send(new DeleteCommand({
                        TableName,
                        Key: { userId: filename }
                    }));
                    return res.status(200).json({
                        message:`Object with key ${filename} is deleted from S3 an DynamoDb`,
                        filename

                    })
            } catch (error) {

                if(error.name == "NotFound"){
                    return res.status(500).json({
                    message:"File doesn't exists",
                    error: error.message,  
                })
                }
                return res.status(500).json({
                    message:"Error deleting file",
                    error: err.message,
                    
                })   
            } 
        }

        const existenceResults = await Promise.all(filesToDelete.map(async (filename) => {
            try {
                await s3.send(new HeadObjectCommand({ Bucket, Key: filename }));
                return { filename, exists: true };
            } catch (err) {
                if (err.name === "NotFound") {
                    return { filename, exists: false };
                }
                return { filename, exists: false, error: err.message };
            }
        }));

        const existingFiles = existenceResults.filter(f => f.exists).map(f => f.filename);
        const notExists = existenceResults.filter(f => !f.exists).map(f => f.filename);

        if (notExists.length > 0) {
            return res.status(400).json({
                message: "Some files do not exist",
                notExists,
                existingFiles
            });
        }

        const deletedFiles = [];
        const failedFiles = [];

        await Promise.all(existingFiles.map(async (filename) => {
            try {
                await s3.send(new DeleteObjectCommand({ Bucket, Key: filename }));

                await docClient.send(new DeleteCommand({
                    TableName,
                    Key: { userId: filename }
                }));

                deletedFiles.push(filename);
            } catch (error) {
                failedFiles.push({ filename, reason: error.message });
            }
        }));

        return res.status(200).json({
            message: "Deletion process completed",
            deletedFiles,
            failedFiles
        });

    } catch (error) {
        console.error("Server Error:", error);
        return res.status(500).json({ error: "Internal Server Error", details: error.message });
    }
};

export { deleteS3Object };