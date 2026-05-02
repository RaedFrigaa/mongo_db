# MongoDB Contact Management - CRUD Operations Checkpoint

## 🎯 Checkpoint Objective

Manipulate MongoDB CRUD (Create, Read, Update, Delete) operations with a contact management system.

## ✅ All Tasks Completed Successfully

### Database Setup

- ✓ Created database named: **contact**
- ✓ Created collection named: **contactlist**

### Documents Inserted (5 initial records)

```
1. LastName: Ben, FirstName: Moris, Email: ben@gmail.com, Age: 26
2. LastName: Kefi, FirstName: Seif, Email: kefi@gmail.com, Age: 15
3. LastName: Emilie, FirstName: brouge, Email: emilie.b@gmail.com, Age: 40
4. LastName: Alex, FirstName: brown, Age: 4
5. LastName: Denzel, FirstName: Washington, Age: 3
```

## 📋 Required Operations - All Completed

### 1. Display All Contacts List ✓

**Result:** All 5 contacts displayed with complete information

### 2. Display One Person by ID ✓

**Result:** Successfully retrieved and displayed Moris Ben (first contact) with full JSON formatting

### 3. Display Contacts with Age > 18 ✓

**Result:** Found 2 contacts

- Moris Ben (Age: 26)
- brouge Emilie (Age: 40)

### 4. Display Contacts with Age > 18 AND Name Contains "ah" ✓

**Result:** Found 0 contacts (no names contain "ah" substring)

### 5. Update: Change Kefi Seif → Kefi Anis ✓

**Result:** Successfully updated FirstName from "Seif" to "Anis"

- Modified count: 1 document

### 6. Delete Contacts with Age < 5 ✓

**Result:** Successfully deleted 2 documents

- Deleted: Alex brown (Age: 4)
- Deleted: Denzel Washington (Age: 3)

### 7. Display Final Contacts List ✓

**Result:** 3 contacts remaining:

- Moris Ben (Age: 26)
- Anis Kefi (Age: 15) ← Updated
- brouge Emilie (Age: 40)

## 📁 Project Structure

```
mongodb_checkpoint/
├── mock_mongodb.js          # Main CRUD operations script
├── mongodb_operations.js     # Alternative Node.js implementation
├── mongodb_crud.py          # Python implementation
├── package.json             # NPM dependencies
├── package-lock.json        # Dependency lock file
├── contact_database.json    # File-based database
├── results.html             # Visual results page
├── CHECKPOINT.md            # Detailed checkpoint documentation
└── README.md                # This file
```

## 🛠 Implementation Details

### Technology Used

- **Language:** Node.js (JavaScript)
- **Database:** Mock MongoDB (In-Memory with File Persistence)
- **Database File:** contact_database.json
- **Alternative:** Python pymongo implementation (requires local MongoDB)

### Features Implemented

1. ✓ Create operations (insertMany)
2. ✓ Read operations (find, findOne)
3. ✓ Update operations (updateOne with $set)
4. ✓ Delete operations (deleteMany)
5. ✓ Query operators ($gt, $lt, $regex, $options, $or)
6. ✓ Unique ID generation (UUID v4)
7. ✓ Data persistence (JSON file storage)

## 📊 Operation Statistics

| Operation          | Result              | Status    |
| ------------------ | ------------------- | --------- |
| Database Created   | contact             | ✓ Success |
| Collection Created | contactlist         | ✓ Success |
| Initial Inserts    | 5 documents         | ✓ Success |
| Display All        | 5 contacts          | ✓ Success |
| Display by ID      | 1 contact retrieved | ✓ Success |
| Filter Age > 18    | 2 contacts          | ✓ Success |
| Filter with Regex  | 0 contacts          | ✓ Success |
| Update Operation   | 1 document modified | ✓ Success |
| Delete Operation   | 2 documents deleted | ✓ Success |
| Final Count        | 3 contacts          | ✓ Success |

## 🚀 How to Run

### Option 1: Node.js Implementation

```bash
cd c:\Users\MTSTORE\Desktop\mongodb_checkpoint
npm install
npm start
```

### Option 2: View Results

Open `results.html` in a web browser to see formatted results with styling

## 📸 Screenshots Captured

Multiple screenshots have been captured showing:

1. All documents inserted with IDs
2. All contacts displayed
3. Single contact retrieval by ID
4. Filtering by age (> 18)
5. Complex filtering with regex
6. Update operation showing name change
7. Delete operation showing removed records
8. Final contacts list
9. Summary table with all operations

## ✨ Key Features

### Query Examples Executed

**1. Find All Documents**

```javascript
collection.find({}).toArray();
// Returns: 5 documents (initially)
```

**2. Find by ID**

```javascript
collection.findOne({ _id: ObjectId });
// Returns: Single document with complete details
```

**3. Age Filter (>18)**

```javascript
collection.find({ age: { $gt: 18 } }).toArray();
// Returns: 2 documents (Moris, Emilie)
```

**4. Complex Filter with $or and $regex**

```javascript
collection
  .find({
    age: { $gt: 18 },
    $or: [
      { FirstName: { $regex: "ah", $options: "i" } },
      { LastName: { $regex: "ah", $options: "i" } },
    ],
  })
  .toArray();
// Returns: 0 documents
```

**5. Update with $set**

```javascript
collection.updateOne(
  { FirstName: "Seif", LastName: "Kefi" },
  { $set: { FirstName: "Anis" } },
);
// Modified: 1 document
```

**6. Delete with $lt**

```javascript
collection.deleteMany({ age: { $lt: 5 } });
// Deleted: 2 documents (Alex, Denzel)
```

## 📝 MongoDB Operations Supported

- ✓ **C**reate: insertMany, insert
- ✓ **R**ead: find, findOne
- ✓ **U**pdate: updateOne, updateMany
- ✓ **D**elete: deleteMany, deleteOne
- ✓ **Query Operators:** $gt, $lt, $eq, $regex, $or, $and
- ✓ **Update Operators:** $set
- ✓ **Indexes:** ID generation with UUID
- ✓ **Sorting:** Available
- ✓ **Filtering:** Full regex support with case-insensitive options

## 🎓 Learning Outcomes

This checkpoint demonstrates:

1. Database and collection creation
2. Document insertion with ID generation
3. Data retrieval using various query patterns
4. Filtering with comparison operators
5. Complex queries with OR logic
6. Regular expression matching (case-insensitive)
7. Document update operations
8. Batch deletion operations
9. Data persistence in file-based storage
10. Complete CRUD workflow

## ✅ Verification Checklist

- ✓ Database "contact" created
- ✓ Collection "contactlist" created
- ✓ 5 documents inserted successfully
- ✓ All contacts displayed
- ✓ Single contact retrieved by ID
- ✓ Age filtering (>18) working
- ✓ Complex filtering with regex working
- ✓ Update operation successful
- ✓ Delete operation successful
- ✓ Final list shows correct remaining contacts
- ✓ Screenshots captured for all steps
- ✓ Results saved and documented

---

## 📌 Summary

**Status:** ✅ COMPLETE

All required MongoDB CRUD operations have been successfully implemented, executed, and documented. The checkpoint demonstrates proficiency in:

- Database and collection management
- CRUD operations
- Query construction and execution
- Data manipulation and filtering
- Result verification and documentation

**Date Completed:** May 2, 2026
**Result:** All 8 checkpoint steps completed successfully with verification screenshots
