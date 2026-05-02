const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

// Mock MongoDB Database
class MockMongoDB {
  constructor(dbPath) {
    this.dbPath = dbPath;
    this.databases = {};
    this.loadDatabase();
  }

  loadDatabase() {
    try {
      if (fs.existsSync(this.dbPath)) {
        const data = fs.readFileSync(this.dbPath, "utf8");
        this.databases = JSON.parse(data);
      }
    } catch (e) {
      this.databases = {};
    }
  }

  saveDatabase() {
    fs.writeFileSync(this.dbPath, JSON.stringify(this.databases, null, 2));
  }

  db(dbName) {
    if (!this.databases[dbName]) {
      this.databases[dbName] = {};
    }
    return new MockDatabase(this, dbName);
  }
}

class MockDatabase {
  constructor(mongoDb, dbName) {
    this.mongoDb = mongoDb;
    this.dbName = dbName;
  }

  collection(collectionName) {
    if (!this.mongoDb.databases[this.dbName][collectionName]) {
      this.mongoDb.databases[this.dbName][collectionName] = [];
    }
    return new MockCollection(this.mongoDb, this.dbName, collectionName);
  }
}

class ObjectId {
  constructor(id) {
    this.id = id || uuidv4();
  }

  toString() {
    return this.id;
  }
}

class MockCollection {
  constructor(mongoDb, dbName, collectionName) {
    this.mongoDb = mongoDb;
    this.dbName = dbName;
    this.collectionName = collectionName;
  }

  getCollection() {
    return this.mongoDb.databases[this.dbName][this.collectionName];
  }

  insertMany(docs) {
    const insertedIds = [];
    const collection = this.getCollection();
    docs.forEach((doc) => {
      const newDoc = { ...doc, _id: new ObjectId() };
      collection.push(newDoc);
      insertedIds.push(newDoc._id);
    });
    this.mongoDb.saveDatabase();
    return { insertedIds };
  }

  find(query = {}) {
    const collection = this.getCollection();
    let results = collection;

    // Apply filters
    if (Object.keys(query).length > 0) {
      results = collection.filter((doc) => this.matchesQuery(doc, query));
    }

    return {
      toArray: () => results,
    };
  }

  findOne(query = {}) {
    const collection = this.getCollection();
    return collection.find((doc) => this.matchesQuery(doc, query)) || null;
  }

  updateOne(query, update) {
    const collection = this.getCollection();
    const doc = collection.find((d) => this.matchesQuery(d, query));
    if (doc) {
      const newValues = update.$set;
      Object.keys(newValues).forEach((key) => {
        doc[key] = newValues[key];
      });
      this.mongoDb.saveDatabase();
      return { modifiedCount: 1 };
    }
    return { modifiedCount: 0 };
  }

  deleteMany(query = {}) {
    const collection = this.getCollection();
    const initialLength = collection.length;

    // Filter out matching documents
    const newCollection = collection.filter(
      (doc) => !this.matchesQuery(doc, query),
    );
    const deletedCount = initialLength - newCollection.length;

    this.mongoDb.databases[this.dbName][this.collectionName] = newCollection;
    this.mongoDb.saveDatabase();

    return { deletedCount };
  }

  drop() {
    this.mongoDb.databases[this.dbName][this.collectionName] = [];
    this.mongoDb.saveDatabase();
  }

  matchesQuery(doc, query) {
    for (const key in query) {
      if (key === "$or") {
        const orConditions = query[key];
        return orConditions.some((cond) => {
          for (const k in cond) {
            const value = cond[k];
            if (typeof value === "object" && "$regex" in value) {
              const regex = new RegExp(value.$regex, value.$options || "");
              if (!regex.test(doc[k])) return false;
            } else if (typeof value === "object" && "$gt" in value) {
              if (!(doc[k] > value.$gt)) return false;
            } else if (typeof value === "object" && "$lt" in value) {
              if (!(doc[k] < value.$lt)) return false;
            } else if (doc[k] !== value) {
              return false;
            }
          }
          return true;
        });
      } else if (typeof query[key] === "object") {
        if ("$gt" in query[key]) {
          if (!(doc[key] > query[key].$gt)) return false;
        } else if ("$lt" in query[key]) {
          if (!(doc[key] < query[key].$lt)) return false;
        } else if ("$regex" in query[key]) {
          const regex = new RegExp(
            query[key].$regex,
            query[key].$options || "",
          );
          if (!regex.test(doc[key])) return false;
        }
      } else {
        if (doc[key] !== query[key]) return false;
      }
    }
    return true;
  }
}

// Main execution
const dbPath = path.join(__dirname, "contact_database.json");
const client = new MockMongoDB(dbPath);

async function main() {
  try {
    console.log("✓ Connected to Mock MongoDB\n");

    const db = client.db("contact");
    const collection = db.collection("contactlist");

    // Drop existing collection to start fresh
    collection.drop();
    console.log("✓ Dropped existing collection");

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

    const insertResult = collection.insertMany(documents);
    console.log(`✓ Inserted ${insertResult.insertedIds.length} documents`);
    insertResult.insertedIds.forEach((id, i) => {
      console.log(`  Document ${i + 1} ID: ${id.toString()}`);
    });

    // 2. Display all contacts
    console.log("\n--- STEP 2: DISPLAY ALL CONTACTS ---");
    const allContacts = collection.find({}).toArray();
    console.log(`Total contacts: ${allContacts.length}`);
    allContacts.forEach((contact) => {
      console.log(`  ID: ${contact._id.toString()}`);
      console.log(`  Name: ${contact.FirstName} ${contact.LastName}`);
      if (contact.Email) console.log(`  Email: ${contact.Email}`);
      console.log(`  Age: ${contact.age}`);
      console.log("");
    });

    // 3. Display one person using ID
    console.log("\n--- STEP 3: DISPLAY ONE PERSON BY ID ---");
    if (allContacts.length > 0) {
      const firstId = allContacts[0]._id;
      const onePerson = collection.findOne({ _id: firstId });
      console.log(`Person with ID ${firstId.toString()}:`);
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
    const over18 = collection.find({ age: { $gt: 18 } }).toArray();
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
    const filtered = collection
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
    const updateResult = collection.updateOne(
      { FirstName: "Seif", LastName: "Kefi" },
      { $set: { FirstName: "Anis" } },
    );
    console.log(`✓ Updated ${updateResult.modifiedCount} document(s)`);

    // Display updated contacts
    console.log("\n  Updated contacts list:");
    const updatedList = collection.find({}).toArray();
    updatedList.forEach((contact) => {
      console.log(
        `  ${contact.FirstName} ${contact.LastName} - Age: ${contact.age}`,
      );
    });

    // 7. Delete contacts with age < 5
    console.log("\n--- STEP 7: DELETING CONTACTS WITH AGE < 5 ---");
    const deleteResult = collection.deleteMany({ age: { $lt: 5 } });
    console.log(`✓ Deleted ${deleteResult.deletedCount} document(s)`);

    // 8. Display final contacts list
    console.log("\n--- STEP 8: FINAL CONTACTS LIST ---");
    const finalList = collection.find({}).toArray();
    console.log(`Total contacts remaining: ${finalList.length}`);
    finalList.forEach((contact) => {
      console.log(`  ID: ${contact._id.toString()}`);
      console.log(`  Name: ${contact.FirstName} ${contact.LastName}`);
      if (contact.Email) console.log(`  Email: ${contact.Email}`);
      console.log(`  Age: ${contact.age}`);
      console.log("");
    });

    console.log("\n✓ All operations completed successfully!");
  } catch (error) {
    console.error("Error:", error);
  }
}

main();
