#!/usr/bin/env python3
"""
MongoDB CRUD Operations Simulation
This script demonstrates MongoDB CRUD operations using pymongo with MongoDB Atlas or local MongoDB
"""

try:
    from pymongo import MongoClient
    from pymongo.errors import ConnectionFailure
    from datetime import datetime
    import json
    from bson import ObjectId
except ImportError:
    print("pymongo not installed. Install with: pip install pymongo")
    exit(1)

class ContactManager:
    def __init__(self):
        """Initialize MongoDB connection"""
        self.client = None
        self.db = None
        self.collection = None
        self.connect()
    
    def connect(self):
        """Connect to MongoDB"""
        try:
            # Try local MongoDB first
            self.client = MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=5000)
            # The ismaster command is cheap and does not require auth.
            self.client.admin.command('ismaster')
            self.db = self.client['contact']
            self.collection = self.db['contactlist']
            print("✓ Connected to local MongoDB")
        except ConnectionFailure:
            print("Could not connect to local MongoDB. Please ensure MongoDB is running on localhost:27017")
            exit(1)
    
    def insert_contacts(self):
        """Insert contact documents"""
        print("\n--- STEP 1: INSERTING DOCUMENTS ---")
        documents = [
            {"LastName": "Ben", "FirstName": "Moris", "Email": "ben@gmail.com", "age": 26},
            {"LastName": "Kefi", "FirstName": "Seif", "Email": "kefi@gmail.com", "age": 15},
            {"LastName": "Emilie", "FirstName": "brouge", "Email": "emilie.b@gmail.com", "age": 40},
            {"LastName": "Alex", "FirstName": "brown", "age": 4},
            {"LastName": "Denzel", "FirstName": "Washington", "age": 3}
        ]
        
        # Drop existing collection
        try:
            self.collection.drop()
            print("✓ Dropped existing collection")
        except:
            pass
        
        result = self.collection.insert_many(documents)
        print(f"✓ Inserted {len(result.inserted_ids)} documents")
        for i, doc_id in enumerate(result.inserted_ids):
            print(f"  Document {i+1} ID: {doc_id}")
        
        return result.inserted_ids
    
    def display_all_contacts(self):
        """Display all contacts"""
        print("\n--- STEP 2: DISPLAY ALL CONTACTS ---")
        contacts = list(self.collection.find({}))
        print(f"Total contacts: {len(contacts)}")
        for contact in contacts:
            print(f"  ID: {contact['_id']}")
            print(f"  Name: {contact['FirstName']} {contact['LastName']}")
            if 'Email' in contact:
                print(f"  Email: {contact['Email']}")
            print(f"  Age: {contact['age']}")
            print()
        return contacts
    
    def display_one_contact(self, contact_id):
        """Display one contact by ID"""
        print("\n--- STEP 3: DISPLAY ONE PERSON BY ID ---")
        contact = self.collection.find_one({"_id": contact_id})
        if contact:
            print(f"Person with ID {contact_id}:")
            print(json.dumps(self._serialize_contact(contact), indent=2))
        return contact
    
    def _serialize_contact(self, contact):
        """Convert ObjectId to string for JSON serialization"""
        contact_copy = contact.copy()
        contact_copy['_id'] = str(contact_copy['_id'])
        return contact_copy
    
    def display_contacts_over_18(self):
        """Display contacts with age > 18"""
        print("\n--- STEP 4: CONTACTS WITH AGE > 18 ---")
        contacts = list(self.collection.find({"age": {"$gt": 18}}))
        print(f"Found {len(contacts)} contacts:")
        for contact in contacts:
            print(f"  {contact['FirstName']} {contact['LastName']} - Age: {contact['age']}")
        return contacts
    
    def display_contacts_over_18_with_ah(self):
        """Display contacts with age > 18 and name containing 'ah'"""
        print("\n--- STEP 5: CONTACTS WITH AGE > 18 AND NAME CONTAINING 'ah' ---")
        contacts = list(self.collection.find({
            "age": {"$gt": 18},
            "$or": [
                {"FirstName": {"$regex": "ah", "$options": "i"}},
                {"LastName": {"$regex": "ah", "$options": "i"}}
            ]
        }))
        print(f"Found {len(contacts)} contacts:")
        for contact in contacts:
            print(f"  {contact['FirstName']} {contact['LastName']} - Age: {contact['age']}")
        return contacts
    
    def update_seif_to_anis(self):
        """Update Kefi Seif to Kefi Anis"""
        print("\n--- STEP 6: UPDATING KEFI SEIF TO KEFI ANIS ---")
        result = self.collection.update_one(
            {"FirstName": "Seif", "LastName": "Kefi"},
            {"$set": {"FirstName": "Anis"}}
        )
        print(f"✓ Updated {result.modified_count} document(s)")
        
        # Display updated list
        print("\n  Updated contacts list:")
        updated_list = list(self.collection.find({}))
        for contact in updated_list:
            print(f"  {contact['FirstName']} {contact['LastName']} - Age: {contact['age']}")
        return updated_list
    
    def delete_contacts_under_5(self):
        """Delete contacts with age < 5"""
        print("\n--- STEP 7: DELETING CONTACTS WITH AGE < 5 ---")
        result = self.collection.delete_many({"age": {"$lt": 5}})
        print(f"✓ Deleted {result.deleted_count} document(s)")
        return result.deleted_count
    
    def display_final_contacts(self):
        """Display final contacts list"""
        print("\n--- STEP 8: FINAL CONTACTS LIST ---")
        contacts = list(self.collection.find({}))
        print(f"Total contacts remaining: {len(contacts)}")
        for contact in contacts:
            print(f"  ID: {contact['_id']}")
            print(f"  Name: {contact['FirstName']} {contact['LastName']}")
            if 'Email' in contact:
                print(f"  Email: {contact['Email']}")
            print(f"  Age: {contact['age']}")
            print()
        return contacts
    
    def run_all_operations(self):
        """Run all CRUD operations"""
        try:
            # 1. Insert contacts
            ids = self.insert_contacts()
            
            # 2. Display all contacts
            self.display_all_contacts()
            
            # 3. Display one contact
            if ids:
                self.display_one_contact(ids[0])
            
            # 4. Contacts over 18
            self.display_contacts_over_18()
            
            # 5. Contacts over 18 with 'ah' in name
            self.display_contacts_over_18_with_ah()
            
            # 6. Update Seif to Anis
            self.update_seif_to_anis()
            
            # 7. Delete contacts under 5
            self.delete_contacts_under_5()
            
            # 8. Final contacts list
            self.display_final_contacts()
            
            print("\n✓ All operations completed successfully!")
        except Exception as e:
            print(f"Error: {e}")
            import traceback
            traceback.print_exc()
        finally:
            if self.client:
                self.client.close()
                print("\n✓ Connection closed")

if __name__ == "__main__":
    manager = ContactManager()
    manager.run_all_operations()
