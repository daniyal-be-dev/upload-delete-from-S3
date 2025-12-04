import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { PutCommand, DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: "eu-north-1" });
const dynamoDB = DynamoDBDocumentClient.from(client);


const TableName = "S3-Objects-Data";

const handler = async (event) => {
  console.log("S3 event occured");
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

  await dynamoDB.send(new PutCommand(params));



  return { success: true };
};

export { handler }