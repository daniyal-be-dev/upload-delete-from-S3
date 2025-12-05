import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { PutCommand, DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { json } from "express";

const client = new DynamoDBClient({ region: "eu-north-1" });
const dynamoDB = DynamoDBDocumentClient.from(client);


const TableName = "S3-Objects-Data";

const handler = async (event) => {
try {

    console.log("event occured:",JSON.stringify(event,null,2));
  
    const record = event.Records[0];
    const bucket = record.s3.bucket.name;
    const key = record.s3.object.key;
    const size = record.s3.object.size;
    const uploadedAt = record.eventTime;
  
    const params = {
      TableName: TableName,
      Item: {
        userId: key,
        file_key: key,
        bucket_name: bucket,
        file_size: size,
        upload_time: uploadedAt
      }
    };
  
    const savedToDynamo = await dynamoDB.send(new PutCommand(params));
    if(savedToDynamo.success){
     console.log("saved to DynamoDB")

    }

} catch (error) {

  return {
      success: false,
      message: `Error saving to DynamoDB for object: ${key}`,

      
    };

  
}
};

export { handler }

