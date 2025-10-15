# Team IQ Node - Express MongoDB Application

A basic Node.js REST API built with Express and MongoDB.

## Features

- Express.js server
- MongoDB database connection with Mongoose
- RESTful API structure
- Environment variable configuration
- CORS enabled
- Two user types: Interns and Organizations
- Mongoose discriminators for flexible user modeling
- Basic CRUD operations for Interns and Organizations
- Two-tier invitation system: workspace and project invitations
- Team/workspace member management
- Invitation-only registration (interns can only register with valid invite)
- API versioning (v1)
- Multi-step intern registration with email verification
- Complete Postman collection for easy API testing

## Prerequisites

Before running this application, make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (running locally or MongoDB Atlas account)
- npm or yarn

## Installation

1. Clone the repository or navigate to the project directory:

```bash
cd team-iq-node
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root directory with the following variables:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/team-iq
NODE_ENV=development
```

**Note:** If you're using MongoDB Atlas, your `MONGO_URI` will look like:

```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/team-iq?retryWrites=true&w=majority
```

## Running the Application

### Development Mode (with auto-restart on file changes):

```bash
npm run dev
```

### Production Mode:

```bash
npm start
```

The server will start on `http://localhost:5000` (or the PORT specified in your .env file).

## Project Structure

```
team-iq-node/
├── config/
│   └── database.js                        # MongoDB connection configuration
├── controllers/
│   ├── internController.js                # Intern controller with CRUD operations
│   ├── organizationController.js          # Organization controller with CRUD operations
│   ├── invitationController.js            # Invitation controller (workspace & project)
│   ├── teamMemberController.js            # Team member/workspace management
│   └── userController.js                  # (Legacy) User controller
├── models/
│   ├── User.js                            # Base User model schema
│   ├── Intern.js                          # Intern model (extends User)
│   ├── Organization.js                    # Organization model (extends User)
│   ├── Invitation.js                      # Invitation model (workspace & project)
│   └── TeamMember.js                      # Team/workspace member model
├── routes/
│   ├── authRoutes.js                      # Authentication & registration routes
│   ├── internRoutes.js                    # Intern routes
│   ├── organizationRoutes.js              # Organization routes
│   ├── invitationRoutes.js                # Invitation routes (workspace & project)
│   ├── teamMemberRoutes.js                # Team member/workspace routes
│   └── userRoutes.js                      # (Legacy) User routes
├── .gitignore
├── package.json
├── server.js                              # Main application entry point
├── Team-IQ-API.postman_collection.json    # Postman collection for API testing
├── Team-IQ-API.postman_environment.json   # Postman environment variables
└── README.md
```

## API Endpoints

### Base URL

```
http://localhost:5000/api/v1
```

### Authentication & Registration

| Method | Endpoint                          | Description                                  |
| ------ | --------------------------------- | -------------------------------------------- |
| POST   | `/auth/register/intern`           | Register a new intern (Sign Up)              |
| POST   | `/auth/register/organization`     | Register a new organization                  |
| PUT    | `/auth/intern/:id/verify-email`   | Verify intern email                          |
| PUT    | `/auth/intern/:id/complete-setup` | Complete account setup (add track and stack) |

### Interns

| Method | Endpoint       | Description               |
| ------ | -------------- | ------------------------- |
| GET    | `/interns`     | Get all interns           |
| GET    | `/interns/:id` | Get a single intern by ID |
| PUT    | `/interns/:id` | Update an intern by ID    |
| DELETE | `/interns/:id` | Delete an intern by ID    |

### Organizations

| Method | Endpoint             | Description                     |
| ------ | -------------------- | ------------------------------- |
| GET    | `/organizations`     | Get all organizations           |
| GET    | `/organizations/:id` | Get a single organization by ID |
| PUT    | `/organizations/:id` | Update an organization by ID    |
| DELETE | `/organizations/:id` | Delete an organization by ID    |

### Invitations

Organizations use a two-tier invitation system:

1. **Workspace Invitations**: Invite interns to join the organization team
2. **Project Invitations**: Invite existing team members to specific projects

| Method | Endpoint                                    | Description                                      |
| ------ | ------------------------------------------- | ------------------------------------------------ |
| GET    | `/invitations`                              | Get all invitations                              |
| POST   | `/invitations/workspace`                    | Create workspace invitation (org invites intern) |
| POST   | `/invitations/project`                      | Create project invitation (for team members)     |
| GET    | `/invitations/verify/:token`                | Verify invitation token for registration         |
| GET    | `/invitations/:id`                          | Get a single invitation by ID                    |
| GET    | `/invitations/organization/:organizationId` | Get all invitations by organization              |
| GET    | `/invitations/intern/:internIdOrEmail`      | Get all invitations for an intern                |
| PUT    | `/invitations/:id/accept`                   | Accept an invitation (by intern)                 |
| PUT    | `/invitations/:id/reject`                   | Reject an invitation (by intern)                 |
| PUT    | `/invitations/:id/cancel`                   | Cancel an invitation (by org)                    |
| DELETE | `/invitations/:id`                          | Delete an invitation                             |

### Team Members (Workspace Management)

Manage organization team members.

| Method | Endpoint                               | Description                                |
| ------ | -------------------------------------- | ------------------------------------------ |
| GET    | `/team-members/organization/:orgId`    | Get all team members of an organization    |
| GET    | `/team-members/intern/:internId`       | Get all organizations an intern belongs to |
| GET    | `/team-members/check/:orgId/:internId` | Check if intern is member of organization  |
| POST   | `/team-members`                        | Add intern to organization team            |
| PUT    | `/team-members/:id`                    | Update team member role/permissions        |
| DELETE | `/team-members/:id`                    | Remove team member from organization       |

### Example API Requests

#### Intern Registration Flow

**Step 1: Sign Up (POST /api/v1/auth/register/intern)**

During sign up, interns only provide basic information (NO track/stack required):

```json
{
  "firstname": "John",
  "lastname": "Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "repeatPassword": "password123",
  "country": "USA"
}
```

**Step 2: Verify Email (PUT /api/v1/auth/intern/:id/verify-email)**

After email verification (no body required):

```json
{}
```

**Step 3: Complete Account Setup (PUT /api/v1/auth/intern/:id/complete-setup)**

After email verification, intern is redirected to `/account-setup` to add track and stack:

```json
{
  "track": "frontend",
  "stack": "react"
}
```

#### Organization Registration

**Register Organization (POST /api/v1/auth/register/organization)**

```json
{
  "organizationName": "Tech Corp",
  "teamSize": 50,
  "email": "contact@techcorp.com",
  "country": "USA",
  "password": "password123"
}
```

#### Workspace & Project Invitation System

**Step 1: Create Workspace Invitation (POST /api/v1/invitations/workspace)**

Organization invites an intern to join their workspace/team by email:

```json
{
  "organization": "org_id_here",
  "internEmail": "intern@example.com",
  "role": "Frontend Developer",
  "message": "Join our team!"
}
```

**Step 2: Intern Registers with Invitation Token**

Intern uses the invitation token to create their account (see Intern Registration Flow above).

**Step 3: Create Project Invitation (POST /api/v1/invitations/project)**

After intern is a team member, organization can invite them to specific projects:

```json
{
  "organization": "org_id_here",
  "internEmail": "intern@example.com",
  "projectName": "Mobile App Development",
  "projectDescription": "Build a React Native mobile app",
  "role": "Frontend Developer",
  "message": "We'd like you to work on this project!"
}
```

**Accept/Reject Invitation**

```json
PUT /api/v1/invitations/:id/accept
PUT /api/v1/invitations/:id/reject
{}
```

**Get Team Members**

```
GET /api/v1/team-members/organization/:orgId
GET /api/v1/team-members/intern/:internId
```

**Update an Intern (PUT /api/v1/interns/:id)**

You can update any intern field after account setup:

```json
{
  "track": "fullstack",
  "stack": "MERN"
}
```

## Testing the API

### Using Postman (Recommended)

We've included a complete Postman collection for easy API testing:

1. **Import the Collection:**
   - Open Postman
   - Click "Import" button
   - Select `Team-IQ-API.postman_collection.json`
2. **Import the Environment (Optional but Recommended):**

   - Click "Import" button
   - Select `Team-IQ-API.postman_environment.json`
   - Select "Team IQ - Development" from the environment dropdown

3. **Start Testing:**
   - All endpoints are organized by category
   - The base URL is set to `http://localhost:5000/api/v1`
   - Update the placeholder IDs (e.g., `INTERN_ID_HERE`) with actual IDs from your responses

### Other Testing Tools

You can also test the API using:

- [Insomnia](https://insomnia.rest/)
- cURL commands
- Thunder Client (VS Code extension)
- REST Client (VS Code extension)

Example cURL commands:

**Create an Intern (Sign Up):**

```bash
curl -X POST http://localhost:5000/api/v1/auth/register/intern \
  -H "Content-Type: application/json" \
  -d '{
    "firstname":"John",
    "lastname":"Doe",
    "username":"johndoe",
    "email":"john@example.com",
    "password":"password123",
    "repeatPassword":"password123",
    "country":"USA"
  }'
```

**Complete Intern Account Setup:**

```bash
curl -X PUT http://localhost:5000/api/v1/auth/intern/INTERN_ID/complete-setup \
  -H "Content-Type: application/json" \
  -d '{
    "track":"frontend",
    "stack":"react"
  }'
```

**Create an Organization:**

```bash
curl -X POST http://localhost:5000/api/v1/auth/register/organization \
  -H "Content-Type: application/json" \
  -d '{
    "organizationName":"Tech Corp",
    "teamSize":50,
    "email":"contact@techcorp.com",
    "country":"USA",
    "password":"password123"
  }'
```

**Create a Workspace Invitation:**

```bash
curl -X POST http://localhost:5000/api/v1/invitations/workspace \
  -H "Content-Type: application/json" \
  -d '{
    "organization":"ORG_ID",
    "internEmail":"intern@example.com",
    "role":"Frontend Developer",
    "message":"Join our workspace!"
  }'
```

**Create a Project Invitation:**

```bash
curl -X POST http://localhost:5000/api/v1/invitations/project \
  -H "Content-Type: application/json" \
  -d '{
    "organization":"ORG_ID",
    "internEmail":"intern@example.com",
    "projectName":"Mobile App Development",
    "projectDescription":"Build a React Native mobile app",
    "role":"Frontend Developer",
    "message":"Join this project!"
  }'
```

**Get Team Members:**

```bash
curl -X GET http://localhost:5000/api/v1/team-members/organization/ORG_ID
```

## Data Models

This application uses Mongoose discriminators to create two user types that share common fields but have specific attributes.

### Base User Model

All users (Interns and Organizations) inherit these fields:

- `email` (String, required, unique)
- `password` (String, required, min 6 characters)
- `country` (String, required)
- `userType` (String, automatically set to "Intern" or "Organization")
- `createdAt` & `updatedAt` (Timestamps, automatically managed)

### Intern Model

In addition to base User fields, Interns have:

- `firstname` (String, required)
- `lastname` (String, required)
- `username` (String, required, unique)
- `isEmailVerified` (Boolean, default: false)
- `isProfileComplete` (Boolean, default: false)
- `track` (String, optional during sign up, required for complete setup, enum: frontend, backend, fullstack, mobile, devops, data-science, ui-ux, other)
- `stack` (String, optional during sign up, required for complete setup)

**Registration Flow:**

1. **Sign Up**: Intern registers with basic info (no track/stack)
2. **Email Verification**: System verifies the email
3. **Account Setup**: After verification, intern completes profile by adding track and stack

### Organization Model

In addition to base User fields, Organizations have:

- `organizationName` (String, required)
- `teamSize` (Number, required, minimum: 1)

### Invitation Model

Two types of invitations with different purposes:

**Common Fields:**

- `invitationType` (String, enum: workspace, project, required)
- `organization` (ObjectId, ref: User, required)
- `internEmail` (String, required)
- `intern` (ObjectId, ref: User, set after registration)
- `role` (String, required)
- `invitationToken` (String, unique, auto-generated)
- `status` (String, enum: pending, accepted, rejected, cancelled, expired)
- `isUsed` (Boolean, tracks if used for registration)
- `message` (String, optional)
- `expiresAt` (Date, default: 7 days)
- `createdAt` & `updatedAt` (Timestamps)

**Workspace Invitation Additional Fields:**

- Used to invite new interns to join the organization

**Project Invitation Additional Fields:**

- `projectName` (String, required)
- `projectDescription` (String, optional)
- Can only be sent to existing team members

**Invitation Flow:**

1. **Workspace Invitation**: Org invites intern by email → Intern registers → Auto-added to team
2. **Project Invitation**: Org invites team member to project → Intern accepts/rejects
3. **Cancel/Expire**: Organization can cancel, or invitation expires after 7 days

### Team Member Model

Tracks which interns belong to which organization workspaces:

- `organization` (ObjectId, ref: User, required)
- `intern` (ObjectId, ref: User, required)
- `role` (String, required)
- `status` (String, enum: active, inactive, removed)
- `permissions` (Array of Strings)
- `joinedAt` (Date, auto-generated)
- `createdAt` & `updatedAt` (Timestamps)

## MongoDB Setup

### Local MongoDB

1. Install MongoDB Community Edition
2. Start MongoDB service:
   - Windows: MongoDB should start automatically as a service
   - macOS: `brew services start mongodb-community`
   - Linux: `sudo systemctl start mongod`

### MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Create a database user
4. Whitelist your IP address
5. Get your connection string and update the `MONGO_URI` in your `.env` file

## Dependencies

- **express**: Fast, unopinionated web framework for Node.js
- **mongoose**: MongoDB object modeling tool
- **dotenv**: Loads environment variables from .env file
- **cors**: Enable CORS with various options
- **body-parser**: Parse incoming request bodies

## Dev Dependencies

- **nodemon**: Automatically restart the server on file changes

## Next Steps

Here are some suggestions to enhance this application:

1. Add authentication (JWT, Passport.js)
2. Add input validation (express-validator, Joi)
3. Implement error handling middleware
4. Add password hashing (bcrypt)
5. Add logging (morgan, winston)
6. Add API documentation (Swagger)
7. Add unit and integration tests (Jest, Mocha)
8. Implement pagination for GET requests
9. Add rate limiting
10. Add security middleware (helmet)

## License

ISC
