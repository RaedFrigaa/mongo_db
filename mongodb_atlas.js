require("dotenv").config();
const { MongoClient, ObjectId } = require("mongodb");

// MongoDB Atlas Connection String from environment or hardcoded fallback
const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://raed:raed23@raed.vddkapd.mongodb.net/?appName=Raed";
const DATABASE_NAME = process.env.DATABASE_NAME || "contact";
const COLLECTION_NAME = process.env.COLLECTION_NAME || "contactlist";

let client;

async function connectToMongoDB() {
  try {
    console.log("📡 Attempting to connect to MongoDB Atlas...");
    console.log(`URI: mongodb+srv://raed:***@raed.vddkapd.mongodb.net\n`);

    client = new MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 15000,
      family: 4, // Force IPv4
    });

    await client.connect();
    console.log("✓ Successfully connected to MongoDB Atlas\n");

    // Verify connection
    await client.db("admin").command({ ping: 1 });
    console.log("✓ MongoDB ping successful\n");

    return client;
  } catch (error) {
    console.error("✗ Failed to connect to MongoDB Atlas");
    console.error(`Error: ${error.message}`);
    console.error("\n📝 Troubleshooting Tips:");
    console.error("1. Check your internet connection");
    console.error("2. Verify MongoDB Atlas cluster is active and running");
    console.error(
      "3. Check if your IP address is whitelisted in MongoDB Atlas network access",
    );
    console.error(
      "4. Verify the connection string and credentials are correct",
    );
    process.exit(1);
  }
}

async function main() {
  try {
    // Connect to MongoDB
    await connectToMongoDB();

    const db = client.db(DATABASE_NAME);
    const collection = db.collection(COLLECTION_NAME);

    // Drop existing collection to start fresh
    try {
      await collection.drop();
      console.log("✓ Dropped existing collection");
    } catch (e) {
      // Collection doesn't exist yet
    }

    // 1. Insert documents
    console.log("\n--- STEP 1: INSERTING DOCUMENTS ---");
    const documents = [
      { LastName: "Ben", FirstName: "Moris", Email: "ben@gmail.com", age: 26 },
      { LastName: "Kefi", FirstName: "Seif", Email: "kefi@gmail.com", age: 15 },
      {
        LastName: "Emilie",
        FirstName: "brouge",
        Email: "emilie.b@gmail.com",
        age: 40,
      },
      { LastName: "Alex", FirstName: "brown", age: 4 },
      { LastName: "Denzel", FirstName: "Washington", age: 3 },
    ];

    const insertResult = await collection.insertMany(documents);
    console.log(`✓ Inserted ${insertResult.insertedCount} documents`);
    console.log("Inserted IDs:");
    Object.values(insertResult.insertedIds).forEach((id, i) => {
      console.log(`  Document ${i + 1}: ${id}`);
    });

    // 2. Display all contacts
    console.log("\n--- STEP 2: DISPLAY ALL CONTACTS ---");
    const allContacts = await collection.find({}).toArray();
    console.log(`Total contacts: ${allContacts.length}`);
    allContacts.forEach((contact) => {
      console.log(`  ID: ${contact._id}`);
      console.log(`  Name: ${contact.FirstName} ${contact.LastName}`);
      if (contact.Email) console.log(`  Email: ${contact.Email}`);
      console.log(`  Age: ${contact.age}`);
      console.log("");
    });

    // 3. Display one person using ID
    console.log("\n--- STEP 3: DISPLAY ONE PERSON BY ID ---");
    if (allContacts.length > 0) {
      const firstId = allContacts[0]._id;
      const onePerson = await collection.findOne({ _id: firstId });
      console.log(`Person with ID ${firstId}:`);
      console.log(
        JSON.stringify(
          {
            _id: onePerson._id.toString(),
            LastName: onePerson.LastName,
            FirstName: onePerson.FirstName,
            Email: onePerson.Email,
            age: onePerson.age,
          },
          null,
          2,
        ),
      );
    }

    // 4. Display contacts with age > 18
    console.log("\n--- STEP 4: CONTACTS WITH AGE > 18 ---");
    const over18 = await collection.find({ age: { $gt: 18 } }).toArray();
    console.log(`Found ${over18.length} contacts:`);
    over18.forEach((contact) => {
      console.log(
        `  ${contact.FirstName} ${contact.LastName} - Age: ${contact.age}`,
      );
    });

    // 5. Display contacts with age > 18 and name containing "ah"
    console.log(
      '\n--- STEP 5: CONTACTS WITH AGE > 18 AND NAME CONTAINING "ah" ---',
    );
    const filtered = await collection
      .find({
        age: { $gt: 18 },
        $or: [
          { FirstName: { $regex: "ah", $options: "i" } },
          { LastName: { $regex: "ah", $options: "i" } },
        ],
      })
      .toArray();
    console.log(`Found ${filtered.length} contacts:`);
    filtered.forEach((contact) => {
      console.log(
        `  ${contact.FirstName} ${contact.LastName} - Age: ${contact.age}`,
      );
    });

    // 6. Update: Change "Kefi Seif" to "Kefi Anis"
    console.log("\n--- STEP 6: UPDATING KEFI SEIF TO KEFI ANIS ---");
    const updateResult = await collection.updateOne(
      { FirstName: "Seif", LastName: "Kefi" },
      { $set: { FirstName: "Anis" } },
    );
    console.log(`✓ Updated ${updateResult.modifiedCount} document(s)`);

    // Display updated contacts
    console.log("\n  Updated contacts list:");
    const updatedList = await collection.find({}).toArray();
    updatedList.forEach((contact) => {
      console.log(
        `  ${contact.FirstName} ${contact.LastName} - Age: ${contact.age}`,
      );
    });

    // 7. Delete contacts with age < 5
    console.log("\n--- STEP 7: DELETING CONTACTS WITH AGE < 5 ---");
    const deleteResult = await collection.deleteMany({ age: { $lt: 5 } });
    console.log(`✓ Deleted ${deleteResult.deletedCount} document(s)`);

    // 8. Display final contacts list
    console.log("\n--- STEP 8: FINAL CONTACTS LIST ---");
    const finalList = await collection.find({}).toArray();
    console.log(`Total contacts remaining: ${finalList.length}`);
    finalList.forEach((contact) => {
      console.log(`  ID: ${contact._id}`);
      console.log(`  Name: ${contact.FirstName} ${contact.LastName}`);
      if (contact.Email) console.log(`  Email: ${contact.Email}`);
      console.log(`  Age: ${contact.age}`);
      console.log("");
    });

    console.log("\n✓ All operations completed successfully!");
    console.log(
      `✓ Data is now stored in MongoDB Atlas database: "${DATABASE_NAME}", collection: "${COLLECTION_NAME}"`,
    );
  } catch (error) {
    console.error("Error:", error);
  } finally {
    if (client) {
      await client.close();
      console.log("\n✓ MongoDB connection closed");
    }
  }
}

main();
