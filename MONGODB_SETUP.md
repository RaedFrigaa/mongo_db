# MongoDB Atlas Connection Setup Guide

## Current Status

✗ Connection failed with: `querySrv ECONNREFUSED _mongodb._tcp.raed.vddkapd.mongodb.net`

This error typically indicates:

1. Network connectivity issues
2. DNS resolution problems
3. Firewall blocking MongoDB Atlas connections
4. IP address not whitelisted in MongoDB Atlas

## Your MongoDB Atlas Cluster Information

- **Username:** raed
- **Cluster:** raed.vddkapd.mongodb.net
- **Database:** contact
- **Collection:** contactlist
- **Connection String:** `mongodb+srv://raed:raed23@raed.vddkapd.mongodb.net/?appName=Raed`

## Troubleshooting Steps

### Step 1: Verify IP Address Whitelisting

1. Log in to [MongoDB Atlas](https://account.mongodb.com/account/login)
2. Go to **Network Access** → **IP Whitelist**
3. Add your current IP address or use `0.0.0.0/0` to allow all IPs (not recommended for production)
4. Your current IP can be found at https://whatismyipaddress.com/

### Step 2: Verify Cluster Status

1. Go to **Clusters** in MongoDB Atlas
2. Ensure your cluster "raed" is **RUNNING** (not paused)
3. If paused, click resume to restart the cluster

### Step 3: Check Database Credentials

1. Go to **Database Access** → **Database Users**
2. Verify the user "raed" exists
3. If needed, reset the password
4. Update your connection string with the correct password

### Step 4: Verify Connection String Format

Your connection string should be:

```
mongodb+srv://raed:raed23@raed.vddkapd.mongodb.net/?appName=Raed
```

Make sure:

- Username is correct: `raed`
- Password is correct: `raed23`
- Cluster hostname is correct: `raed.vddkapd.mongodb.net`

### Step 5: Test DNS Resolution

Try these commands in PowerShell:

```powershell
# Test DNS resolution
Resolve-DnsName _mongodb._tcp.raed.vddkapd.mongodb.net

# Test basic connectivity
Test-NetConnection -ComputerName raed.vddkapd.mongodb.net -Port 27017
```

## Security Note ⚠️

Your credentials (username/password) are exposed in:

1. The connection string you provided
2. The mongodb_atlas.js file
3. Commit history if using version control

**Recommended Actions:**

1. ✓ Change your MongoDB Atlas password immediately
2. ✓ Use environment variables instead of hardcoding credentials
3. ✓ Create a new database user for testing
4. ✓ Use `.gitignore` to prevent committing sensitive files

## Using Environment Variables (Recommended)

### Option 1: Create .env file

```
MONGODB_URI=mongodb+srv://raed:newpassword@raed.vddkapd.mongodb.net/?appName=Raed
```

### Option 2: Use environment variables in scripts

```javascript
const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://raed:raed23@raed.vddkapd.mongodb.net/?appName=Raed";
```

## After Whitelisting Your IP

Once you've whitelisted your IP, run:

```bash
npm start
```

This will execute the CRUD operations against your MongoDB Atlas cluster:

1. ✓ Insert 5 contact documents
2. ✓ Display all contacts
3. ✓ Find contact by ID
4. ✓ Filter contacts by age > 18
5. ✓ Complex filtering with regex
6. ✓ Update contact names
7. ✓ Delete contacts by age criteria
8. ✓ Display final results

## Alternative: Use Mock MongoDB

While troubleshooting, you can run the mock version locally:

```bash
npm run mock
```

This uses the file-based mock MongoDB implementation.

## Getting Help

If the connection still fails:

1. Check MongoDB Atlas support: https://support.mongodb.com/
2. Verify your network allows outbound connections to port 27017
3. Check if your organization has network restrictions
4. Ensure MongoDB Atlas account is active and not suspended

---

**Generated:** May 2, 2026
**Status:** Connection guide created - awaiting network configuration
