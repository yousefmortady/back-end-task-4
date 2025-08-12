const { MongoClient } = require('mongodb');

const uri = 'mongodb://localhost:27017';
const dbName = 'operations_demo';
const collectionName = 'users';

async function performMongoDBOperations() {
    let client;
    
    try {
        // Connect to MongoDB
        console.log('Connecting to MongoDB...');
        client = new MongoClient(uri);
        await client.connect();
        console.log('Connected to MongoDB successfully!\n');
        
        const db = client.db(dbName);
        const collection = db.collection(collectionName);
        
        // Clear the collection before starting
        await collection.deleteMany({});
        console.log('Collection cleared for fresh start.\n');
        
        // 1. Use insertOne to add 2 documents to a collection
        console.log('1. Using insertOne to add 2 documents...');
        const result1 = await collection.insertOne({
            name: 'Alice Johnson',
            age: 25,
            email: 'alice@example.com',
            city: 'New York'
        });
        console.log('Inserted document 1 with ID:', result1.insertedId);
        
        const result2 = await collection.insertOne({
            name: 'Bob Smith',
            age: 30,
            email: 'bob@example.com',
            city: 'Los Angeles'
        });
        console.log('Inserted document 2 with ID:', result2.insertedId);
        console.log('Completed insertOne operations\n');
        
        // Display state after insertOne operations
        console.log('State after insertOne operations:');
        const afterInsertOneDocs = await collection.find({}).toArray();
        afterInsertOneDocs.forEach((doc, index) => {
            console.log(`  ${index + 1}. ${doc.name} - Age: ${doc.age}, City: ${doc.city}`);
        });
        console.log('');
        
        // 2. Use insertMany to add 10 documents, ensuring 5 have age 27
        console.log('2. Using insertMany to add 10 documents (5 with age 27)...');
        const documents = [
            { name: 'Charlie Brown', age: 27, email: 'charlie@example.com', city: 'Chicago' },
            { name: 'Diana Prince', age: 28, email: 'diana@example.com', city: 'Boston' },
            { name: 'Edward Wilson', age: 27, email: 'edward@example.com', city: 'Miami' },
            { name: 'Fiona Green', age: 29, email: 'fiona@example.com', city: 'Seattle' },
            { name: 'George Martin', age: 27, email: 'george@example.com', city: 'Denver' },
            { name: 'Helen Davis', age: 31, email: 'helen@example.com', city: 'Austin' },
            { name: 'Ian Thompson', age: 27, email: 'ian@example.com', city: 'Portland' },
            { name: 'Julia Roberts', age: 26, email: 'julia@example.com', city: 'Nashville' },
            { name: 'Kevin Lee', age: 27, email: 'kevin@example.com', city: 'Phoenix' },
            { name: 'Lisa Anderson', age: 32, email: 'lisa@example.com', city: 'San Diego' }
        ];
        
        const result3 = await collection.insertMany(documents);
        console.log('Inserted', result3.insertedIds.length, 'documents');
        console.log('✓ Completed insertMany operations\n');
        
        // Display state after insertMany operations
        console.log('State after insertMany operations:');
        const afterInsertManyDocs = await collection.find({}).toArray();
        afterInsertManyDocs.forEach((doc, index) => {
            console.log(`  ${index + 1}. ${doc.name} - Age: ${doc.age}, City: ${doc.city}`);
        });
        console.log('');
        
        // 3. Use find to display all documents where age is 27
        console.log('3. Finding all documents where age is 27...');
        const age27Docs = await collection.find({ age: 27 }).toArray();
        console.log('Documents with age 27:');
        age27Docs.forEach((doc, index) => {
            console.log(`  ${index + 1}. ${doc.name} - Age: ${doc.age}, City: ${doc.city}`);
        });
        console.log('✓ Found', age27Docs.length, 'documents with age 27\n');
        
        // 4. Use limit to display only the first 3 documents where age is 27
        console.log('4. Using limit to display first 3 documents where age is 27...');
        const limitedDocs = await collection.find({ age: 27 }).limit(3).toArray();
        console.log('First 3 documents with age 27:');
        limitedDocs.forEach((doc, index) => {
            console.log(`  ${index + 1}. ${doc.name} - Age: ${doc.age}, City: ${doc.city}`);
        });
        console.log('✓ Displayed first 3 documents with age 27\n');
        
        // 5. Use $set to update the name field for the first 4 documents
        console.log('5. Using $set to update name field for first 4 documents...');
        const first4Docs = await collection.find({}).limit(4).toArray();
        const staticNames = ['yousef', 'ahmed', 'mortady', 'behery'];
        
        const updatePromises = first4Docs.map((doc, index) => {
            return collection.updateOne(
                { _id: doc._id },
                { $set: { name: staticNames[index] } }
            );
        });
        
        await Promise.all(updatePromises);
        console.log('Updated names for first 4 documents to:', staticNames.join(', '));
        console.log('✓ Completed $set operations\n');
        
        // Display state after $set operation
        console.log('State after $set operation:');
        const afterSetDocs = await collection.find({}).toArray();
        afterSetDocs.forEach((doc, index) => {
            console.log(`  ${index + 1}. ${doc.name} - Age: ${doc.age}, City: ${doc.city}`);
        });
        console.log('');
        
        // 6. Use $inc to increment the age field by 1 for the first 4 documents
        console.log('6. Using $inc to increment age by 1 for first 4 documents...');
        const incResult = await collection.updateMany(
            { _id: { $in: first4Docs.map(doc => doc._id) } },
            { $inc: { age: 1 } }
        );
        console.log('Incremented age for', incResult.modifiedCount, 'documents');
        console.log('✓ Completed $inc operations\n');
        
        // Display state after $inc operation
        console.log('State after $inc operation:');
        const afterIncDocs = await collection.find({}).toArray();
        afterIncDocs.forEach((doc, index) => {
            console.log(`  ${index + 1}. ${doc.name} - Age: ${doc.age}, City: ${doc.city}`);
        });
        console.log('');
        
        // 7. Use updateMany to increment the age field by 10 years for all documents
        console.log('7. Using updateMany to increment age by 10 for all documents...');
        const updateManyResult = await collection.updateMany(
            {},
            { $inc: { age: 10 } }
        );
        console.log('Incremented age by 10 for', updateManyResult.modifiedCount, 'documents');
        console.log('✓ Completed updateMany operations\n');
        
        // Display state after updateMany operation
        console.log('State after updateMany operation:');
        const afterUpdateManyDocs = await collection.find({}).toArray();
        afterUpdateManyDocs.forEach((doc, index) => {
            console.log(`  ${index + 1}. ${doc.name} - Age: ${doc.age}, City: ${doc.city}`);
        });
        console.log('');
        
        // 8. Use deleteMany to delete all documents where age is 41
        console.log('8. Using deleteMany to delete documents where age is 41...');
        const deleteResult = await collection.deleteMany({ age: 41 });
        console.log('Deleted', deleteResult.deletedCount, 'documents with age 41');
        console.log('✓ Completed deleteMany operations\n');
        
        // Display state after deleteMany operation
        console.log('State after deleteMany operation:');
        const afterDeleteDocs = await collection.find({}).toArray();
        afterDeleteDocs.forEach((doc, index) => {
            console.log(`  ${index + 1}. ${doc.name} - Age: ${doc.age}, City: ${doc.city}`);
        });
        console.log('');
        
        // 9. Display the number of deleted documents using deleteCount
        console.log('9. Displaying deleteCount...');
        console.log('Number of deleted documents:', deleteResult.deletedCount);
        console.log('✓ Completed deleteCount display\n');
        
        console.log('✓ All MongoDB operations completed successfully!');
        
    } catch (error) {
        console.error('Error performing MongoDB operations:', error);
    } finally {
        if (client) {
            await client.close();
            console.log('\nMongoDB connection closed.');
        }
    }
}

// Run the operations
performMongoDBOperations().catch(console.error); 