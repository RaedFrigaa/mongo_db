const { MongoClient } = require("mongodb");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;

async function main() {
  try {
    // Start in-memory MongoDB server
    console.log("Starting MongoDB Memory Server...");
    mongoServer = await MongoMemoryServer.create();
    const URI = mongoServer.getUri();
    console.log("✓ MongoDB Memory Server started\n");

    const client = new MongoClient(URI);

    // Connect to MongoDB
    await client.connect();
    console.log("✓ Connected to MongoDB");

    const db = client.db("contact");
    const collection = db.collection("contactlist");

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
    console.log(
      `Inserted IDs: ${Object.values(insertResult.insertedIds).join(", ")}`,
    );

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
      console.log(JSON.stringify(onePerson, null, 2));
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
    await client.close();
  } catch (error) {
    console.error("Error:", error);
  } finally {
    if (mongoServer) {
      await mongoServer.stop();
    }
  }
}

main();
