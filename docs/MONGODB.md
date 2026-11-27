# Connecting MongoDB

The backend reads one setting, `MONGO_URI`, from `backend/.env`. Choose **one** option below. You do not need to create tables or collections: MongoDB creates the database, the `users` and `tasks` collections and the indexes automatically.

If `backend/.env` does not exist yet, run `npm run setup` from the project root.

## Option A: MongoDB Atlas (cloud, free, needed for deployment)

Button names in Atlas change from time to time; look for the closest match.

### 1. Create an account and a free cluster

1. Sign up or log in at https://www.mongodb.com/cloud/atlas.
2. Open your project and click **Create** to start a new cluster.
3. Choose the **Free (M0)** option, a cloud provider and a region near you.
4. Give it a name such as `Cluster0` and click **Create**.

### 2. Create a database user

In the setup wizard (or later under **Database Access** / **Database & Network Access**):

1. Enter a username, for example `taskadmin`.
2. Enter or auto-generate a password. Letters and numbers only avoids encoding problems.
3. Click **Create Database User**.

This user is different from your Atlas login.

### 3. Allow your IP address

1. Under **Network Access** (the IP access list), click **Add IP Address**.
2. Click **Add Current IP Address** and confirm.

If your internet connection changes (college Wi-Fi, mobile hotspot), add the new address too.

### 4. Copy the connection string

1. Go to **Database → Clusters** and click **Connect** on your cluster.
2. Choose **Drivers**, with Node.js as the driver.
3. Copy the string. It looks like this:

```
mongodb+srv://taskadmin:<db_password>@cluster0.ab1cd.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
```

### 5. Put it in `backend/.env`

Make two changes:

1. Replace `<db_password>` (including the `<` and `>`) with the real password.
2. Add the database name `taskmanager` between `.net/` and `?`.

```env
MONGO_URI=mongodb+srv://taskadmin:MyPass123@cluster0.ab1cd.mongodb.net/taskmanager?retryWrites=true&w=majority&appName=Cluster0
```

If the password has special characters, encode them: `@` → `%40`, `:` → `%3A`, `/` → `%2F`, `?` → `%3F`, `#` → `%23`, `%` → `%25`. For example `p@ss#1` becomes `p%40ss%231`.

## Option B: MongoDB on your own computer

### Windows

1. Download **MongoDB Community Server** (MSI) from https://www.mongodb.com/try/download/community.
2. Run it, choose **Complete**, and keep **Install MongoDB as a Service** ticked.
3. Optionally install **MongoDB Compass** to browse your data.
4. The service starts automatically. Check it in the Services app (`MongoDB`).

### macOS (Homebrew)

```bash
brew tap mongodb/brew
brew install mongodb-community@8.0
brew services start mongodb-community@8.0
```

### Linux

Follow the official guide for your distribution at https://www.mongodb.com/docs/manual/administration/install-on-linux/, then:

```bash
sudo systemctl enable --now mongod
```

### Docker (any system)

```bash
docker run -d --name taskmanager-mongo -p 127.0.0.1:27017:27017 -v taskmanager-data:/data/db mongo:8
```

### Setting for all local options

```env
MONGO_URI=mongodb://127.0.0.1:27017/taskmanager
```

Use `127.0.0.1` rather than `localhost` to avoid IPv6 connection problems.

## Check the connection

```bash
npm run dev
```

A successful start prints:

```
MongoDB connected: <host>/taskmanager
API running on http://localhost:5000 (development)
```

http://localhost:5000/api/health should return `{"success":true,"database":"connected"}`.

## View your data

- **Atlas:** open your cluster and click **Browse Collections** (or **Data Explorer**).
- **Compass:** connect using the same string as `MONGO_URI`.

After registering, the `users` collection shows a hashed password starting with `$2b$`, never the plain text.

## Common errors

| Error message contains                            | Cause and fix                                                                                                   |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `bad auth` / `Authentication failed`              | Wrong database username or password, `<db_password>` not replaced, or special characters not encoded            |
| `Could not connect to any servers` / `whitelist`  | Your IP is not on the Atlas IP access list, or the cluster is paused                                            |
| `ECONNREFUSED 127.0.0.1:27017`                    | Local MongoDB is not running                                                                                    |
| `querySrv ECONNREFUSED` / `ENOTFOUND`             | DNS problem or wrong cluster address. Try another network or DNS (8.8.8.8), or in the Connect dialog turn off **SRV Connection String** and use the `mongodb://` version |
| `Invalid scheme`                                  | The value must start with `mongodb://` or `mongodb+srv://`, without quotes or spaces around it                  |

Never commit `backend/.env` or share your connection string.
