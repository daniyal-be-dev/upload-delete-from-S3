import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { S3Client } from '@aws-sdk/client-s3';

let docClient = null;
let s3Client = null;

/**
 * Get or create DynamoDB Document Client
 * @returns {DynamoDBDocumentClient}
 */
export const getDocClient = () => {
    if (!docClient) {
        const dynamoClient = new DynamoDBClient({
            region: process.env.REGION,
            credentials: {
                accessKeyId: process.env.ACCESSKEYID,
                secretAccessKey: process.env.SECRETACCESSKEY
            },
        });
        
        docClient = DynamoDBDocumentClient.from(dynamoClient);
        console.log('✅ DynamoDB Document Client initialized');
    }
    return docClient;
};

/**
 * Get or create S3 Client
 * @returns {S3Client}
 */
export const getS3Client = () => {
    if (!s3Client) {
        s3Client = new S3Client({
            region: process.env.REGION,
            credentials: {
                accessKeyId: process.env.ACCESSKEYID,
                secretAccessKey: process.env.SECRETACCESSKEY
            },
        });
        console.log('✅ S3 Client initialized');
    }
    return s3Client;
};