import { Client, Account, Databases, Storage } from 'appwrite';

// 1. Setup the Client
const client = new Client();
client
    .setEndpoint('https://cloud.appwrite.io/v1')
    .setProject('692b22b2001c4232683e'); // Your Project ID (I got this from your screenshot URL)

// 2. Export the Tools
export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

// 3. Export the IDs (So we don't have to type them again)
export const DATABASE_ID = '692b23a60026ab5cc1d8';
export const COLLECTION_ID = 'materials'; // Make sure this is the ID from Settings, not just the name!
export const BUCKET_ID = '692b259f00001bf55611';