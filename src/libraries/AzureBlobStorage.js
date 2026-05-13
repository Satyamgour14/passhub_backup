import uniqid from "uniqid";
import commonConstants from '~/constants/commonConstants';
const sharp = require("sharp");
const { BlobServiceClient, StorageSharedKeyCredential, generateBlobSASQueryParameters, BlobSASPermissions } = require('@azure/storage-blob');
class AzureBlobStorage {
    /**
     * Upload File.
     *
     * @param  req request param
     * @param  folder upload file folder 
     * @returns {object} uploaded file name
     */

    constructor() {
        this.accountName = this.accountKey = this.blobUrl = this.sharedKeyCredential = this.blobServiceClient = null;
    }

    set _accountName(accountName) {
        this.accountName = accountName;
    }

    set _accountKey(accountKey) {
        this.accountKey = accountKey;
    }

    set _blobUrl(blobUrl) {
        this.blobUrl = blobUrl;
    }

    async initialize() {
        try {
            this.sharedKeyCredential = new StorageSharedKeyCredential(this.accountName, this.accountKey);
            this.blobServiceClient = new BlobServiceClient(this.blobUrl, this.sharedKeyCredential);
        } catch (error) {
            console.error('Initialization failed:', error);
        }
    }

    
    /**
     * 
     * @param {*} file 
     * @param {*} directory 
     * @param {*} convertToWebp 
     * @returns 
     */
    async uploadFile(file, directory = "testing", convertToWebp = false) {
        try {
            if (!file) {
                return { name: "" };
            }

            this.initialize();
            const fileName = `${uniqid()}.webp`;
            let qualityImg = commonConstants.IMAGE.COMPRESS_SIZE;

            // Create a container client
            const containerClient = this.blobServiceClient.getContainerClient(directory);
            const containerExists = await containerClient.exists();

            // Check if the container exists, if not create the container
            if (!containerExists) {
                await containerClient.create({ access: 'blob' });
            }

            let uploadedUrl;
            if (convertToWebp) {
                const image = await sharp(file.data).webp({ quality: qualityImg }).toBuffer();
                uploadedUrl = await this.uploadBuffer(containerClient, fileName, image, directory);
            } else {
                uploadedUrl = await this.uploadBuffer(containerClient, fileName, file.data, directory);
            }

            if (!uploadedUrl.name) {
                throw new Error(uploadedUrl.message);
            }

            return uploadedUrl;
        } catch (err) {
            throw new Error(err.message);
        }
    }



    /**
     * return img url
     * @param {*} containerClient 
     * @param {*} fileName 
     * @param {*} image 
     * @param {*} directory 
     * @returns 
     */
    async uploadBuffer(containerClient, fileName, image, directory) {
        try {
            // Create a blob client
            const blockBlobClient = containerClient.getBlockBlobClient(fileName);

            // Upload the image
            const uploadBlobResponse = await blockBlobClient.upload(image, image.length, {
                accessConditions: { httpAccessConditions: { permissions: 'blob' } },
                blobHTTPHeaders: { blobContentType: 'image/jpeg' } // Adjust content type as needed
            });

            if (uploadBlobResponse) {
                // Generate SAS token for the uploaded blob
                const permissions = BlobSASPermissions.parse("rd");  // Read permission

                const blobSAS = generateBlobSASQueryParameters(
                    {
                        containerName: directory,
                        blobName: fileName,
                        permissions,
                        startsOn: new Date(),
                        expiresOn: new Date("9999-12-31"), // Set to a distant future date
                    },
                    this.sharedKeyCredential
                ).toString();

                const fileSASurl = `${blockBlobClient.url}?${blobSAS}`;

                return { name: fileSASurl };
            } else {
                throw new Error("Upload failed.");
            }
        } catch (error) {
            throw new Error(error.message);
        }
    }



    /**
     * Remove blob file 
     *
     * @param  {String} fileName
     * @param  {String} folder
     * @returns {Boolean} return
     */
    async deleteFile(fileName, directory = "testing") {
        try {
            this.initialize();

            const urlParts = new URL(fileName);
            // Extract container and blob names from the SAS URL
            const containerName = urlParts.pathname.split('/')[1];
            const blobName = urlParts.pathname.split('/').pop();

            // Create a container client
            const containerClient = this.blobServiceClient.getContainerClient(containerName);

            // Check if the container exists
            const containerExists = await containerClient.exists();
            if (!containerExists) {
                throw new Error(`Container '${directory}' does not exist.`);
            }

            // Create a block blob client for the file
            const blockBlobClient = containerClient.getBlockBlobClient(blobName);

            // Check if the blob (file) exists
            const blobExists = await blockBlobClient.exists();

            if (!blobExists) {
                throw new Error(`File '${fileName}' does not exist in '${directory}'.`);
            }

            // Delete the blob (file)
            await blockBlobClient.delete();
            return { status: true, message: `File '${fileName}' deleted successfully from '${directory}'.` };

        } catch (error) {
            return { status: false, message: `Error deleting file: ${error.message}` };
        }
    }

}


module.exports = AzureBlobStorage;