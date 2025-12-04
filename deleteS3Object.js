import {DeleteObjectCommand, HeadObjectCommand} from '@aws-sdk/client-s3';
import { getS3Client } from './aws-client.js';
import { DeleteCommand } from '@aws-sdk/lib-dynamodb';
import {getDocClient} from './aws-client.js';

const Bucket = "s3-deleteobject";
const TableName = "S3-Objects-Data"
const deleteS3Object = async (req, res) => {
    try {
        const docClient = getDocClient();
        const s3 = getS3Client();
        console.log("deleting object");
        const keys = req.body;


        let notExists = [];
        const existingFiles = [];
        if (Array.isArray(keys)) {

            for (let key of keys) {
                let filename = key.filename;
                // console.log("key:", filename);

                const params = {
                    Bucket,
                    Key: filename
                }

                try {

                    const fileExists = await s3.send(new HeadObjectCommand(params));
                   
                    existingFiles.push(filename);
                    // console.log("File exsists:", filename);
                    


                } catch (error) {

                    if(error.name == "NotFound"){
                    // console.log("not existed files:", filename);
                    notExists.push(filename);
                    }
                    else{
                        console.log("server error", error);
                    }

                }
            }
            // if any of the filename provided does not exists then throwing error 
            if(notExists.length >=1){

            console.log("Not Existing files: ", notExists);
            
            console.log("Existing files: ", existingFiles);
            res.status(400).json({message:"Some file does not exists: ",notExists, existingFiles})
            }
           
            // if all the files exists-delete all files  

            else{

                for (let toDel of existingFiles) {

                console.log("To delete:", toDel);

                const params = {
                    Bucket,
                    Key: toDel
                }
                    try {
                        
                        await s3.send(new DeleteObjectCommand(params));

    
                    } catch (error) {
                        console.log("Error Deleting Files: ", error.message);
                    }


            }
            

        }
    }
    //if there is single file to delete
        else {
            console.log("filename: ", keys.filename)

            const s3params = {
                Bucket,
                Key: keys.filename
            }

            const DBParams = {
            TableName,
            Key: {
                userId: keys.filename

            }
        };


            try {
                // const objectFound = await s3.send(new HeadObjectCommand(s3params));
                // console.log("Object Found:");
                
                // const deleteObject = await s3.send(new DeleteObjectCommand(s3params));
                // console.log("Object deleted:");

                const deleteFromDynamo = await  docClient.send(new DeleteCommand(DBParams));

                console.log("Deleted from DB");
                
                console.log(s3params, DBParams)

                res.status(200).json("Deleted successfully from S3 and DynamoDB")
            } catch (error) {
                if (error.name == "NotFound") {
                    console.log(`${keys.filename} does not exists`);
                }
                else {
                    console.log("Server Error", error.message);
                }


            }


        }

        // const params = {
        //     Bucket: Bucket,
        //     Key: key
        // }
        // const findCommand = new HeadObjectCommand(params);
        // const objectFound = await s3.send(findCommand);

        // if (objectFound) {
        //     const deleteCommand = new DeleteObjectCommand(params);
        //     const deletedObject = await s3.send(deleteCommand);

        //     console.log("object deleted:", deletedObject);
        // }



    
    }

     catch (error) {

        console.log("Error: ",error.message);

    }

}

export {deleteS3Object}
